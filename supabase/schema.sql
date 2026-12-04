-- =====================================================================
-- Quiz arbitrage volley — base Supabase (tous les modes d'accès)
-- À exécuter dans Supabase : SQL Editor -> New query -> coller -> Run
-- Le script peut être relancé sans perte de données.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------

-- Réglage global : mode d'accès actif (une seule ligne)
create table if not exists public.app_settings (
  id          boolean primary key default true check (id),
  access_mode text not null default 'public' check (access_mode in ('public', 'password', 'accounts')),
  updated_at  timestamptz not null default now()
);
insert into public.app_settings (id) values (true) on conflict (id) do nothing;

-- Banque de questions (remplie avec build/seed-questions.sql)
create table if not exists public.questions (
  id          text primary key,
  position    integer not null,
  theme       text not null,
  family      text not null,
  question    text not null,
  options     jsonb not null,          -- la bonne réponse est toujours la première
  explanation text,
  reference   text,
  is_vf       boolean not null default false
);

-- Mode « comptes » : arbitres autorisés (et administrateurs, quel que soit le mode)
create table if not exists public.allowed_emails (
  email       text primary key check (email = lower(email)),
  full_name   text,
  blocked     boolean not null default false,
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Mode « mot de passe » : mots de passe d'accès, stockés hachés (bcrypt), un par groupe possible
create table if not exists public.access_passwords (
  id          bigint generated always as identity primary key,
  label       text not null,
  hash        text not null,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Signalements d'erreurs sur les questions (envoyés depuis le quiz)
create table if not exists public.question_reports (
  id             bigint generated always as identity primary key,
  question_id    text not null references public.questions (id) on delete cascade,
  reason         text not null check (reason in ('answer', 'ambiguous', 'explanation', 'typo', 'other')),
  comment        text check (char_length(comment) <= 500),
  reporter_email text,                       -- renseigné seulement en mode comptes (utilisateur connecté)
  ip_hash        text not null,              -- empreinte de l'adresse IP, uniquement pour limiter les abus
  status         text not null default 'open' check (status in ('open', 'done')),
  created_at     timestamptz not null default now()
);
create index if not exists question_reports_status on public.question_reports (status, created_at desc);

-- Journal des mots de passe erronés (limitation des essais)
create table if not exists public.access_attempts (
  id  bigint generated always as identity primary key,
  ip  text not null,
  at  timestamptz not null default now()
);
create index if not exists access_attempts_ip_at on public.access_attempts (ip, at);

-- ---------------------------------------------------------------------
-- 2. Fonctions de contrôle
-- ---------------------------------------------------------------------

create or replace function public.access_mode() returns text
language sql stable security definer set search_path = public as $$
  select access_mode from public.app_settings where id;
$$;

create or replace function public.is_allowed() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.allowed_emails
                 where email = lower(coalesce(auth.jwt() ->> 'email', '')) and not blocked);
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.allowed_emails
                 where email = lower(coalesce(auth.jwt() ->> 'email', '')) and is_admin and not blocked);
$$;

-- Adresse IP du visiteur (transmise par l'API Supabase), pour limiter les essais
create or replace function public.client_ip() returns text
language sql stable as $$
  select coalesce(
    split_part(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ',', 1),
    'inconnue');
$$;

-- Mode « mot de passe » : renvoie les questions si le mot de passe est valide.
-- Réponse : {"ok": true, "questions": [...]} ou {"ok": false, "reason": "wrong" | "throttled" | "mode"}
create or replace function public.questions_with_password(p_password text) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_ip text := public.client_ip();
begin
  if public.access_mode() <> 'password' then
    return jsonb_build_object('ok', false, 'reason', 'mode');
  end if;
  if (select count(*) from public.access_attempts where ip = v_ip and at > now() - interval '15 minutes') >= 10 then
    return jsonb_build_object('ok', false, 'reason', 'throttled');
  end if;
  if p_password is null or not exists (
       select 1 from public.access_passwords where active and hash = extensions.crypt(p_password, hash)) then
    insert into public.access_attempts (ip) values (v_ip);
    delete from public.access_attempts where at < now() - interval '1 day';
    return jsonb_build_object('ok', false, 'reason', 'wrong');
  end if;
  return jsonb_build_object('ok', true, 'questions', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', id, 'family', family, 'theme', theme, 'question', question, 'options', options,
      'explanation', explanation, 'reference', reference, 'is_vf', is_vf) order by position)
    from public.questions), '[]'::jsonb));
end;
$$;

-- Administration : ajouter un mot de passe (haché côté serveur, jamais stocké en clair)
create or replace function public.add_access_password(p_label text, p_password text) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  if not public.is_admin() then raise exception 'Réservé aux administrateurs'; end if;
  if length(coalesce(p_password, '')) < 10 then raise exception 'Le mot de passe doit faire au moins 10 caractères'; end if;
  insert into public.access_passwords (label, hash)
  values (coalesce(nullif(trim(p_label), ''), 'Sans nom'), extensions.crypt(p_password, extensions.gen_salt('bf', 10)));
end;
$$;

-- Signaler une question. Réponse : {"ok": true} ou {"ok": false, "reason": "unknown" | "invalid" | "denied" | "throttled"}
create or replace function public.report_question(p_question_id text, p_reason text, p_comment text) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_hash text := encode(extensions.digest(public.client_ip(), 'sha256'), 'hex');
begin
  if not exists (select 1 from public.questions where id = p_question_id) then
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;
  if p_reason is null or p_reason not in ('answer', 'ambiguous', 'explanation', 'typo', 'other') then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;
  if public.access_mode() = 'accounts' and not public.is_allowed() then
    return jsonb_build_object('ok', false, 'reason', 'denied');
  end if;
  if (select count(*) from public.question_reports where ip_hash = v_hash and created_at > now() - interval '1 hour') >= 20 then
    return jsonb_build_object('ok', false, 'reason', 'throttled');
  end if;
  insert into public.question_reports (question_id, reason, comment, reporter_email, ip_hash)
  values (p_question_id, p_reason, nullif(left(trim(coalesce(p_comment, '')), 500), ''),
          nullif(lower(coalesce(auth.jwt() ->> 'email', '')), ''), v_hash);
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.access_mode(), public.is_allowed(), public.is_admin(), public.client_ip(),
  public.questions_with_password(text), public.add_access_password(text, text),
  public.report_question(text, text, text) from public;
grant execute on function public.access_mode()                  to anon, authenticated;
grant execute on function public.questions_with_password(text)  to anon, authenticated;
grant execute on function public.is_allowed(), public.is_admin()   to anon, authenticated;  -- renvoient faux pour un visiteur
grant execute on function public.add_access_password(text, text)   to authenticated;
grant execute on function public.client_ip()                    to anon, authenticated;
grant execute on function public.report_question(text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Sécurité au niveau des lignes (RLS) : rien n'est accessible sans règle explicite
-- ---------------------------------------------------------------------
alter table public.app_settings     enable row level security;
alter table public.questions        enable row level security;
alter table public.allowed_emails   enable row level security;
alter table public.access_passwords enable row level security;
alter table public.access_attempts  enable row level security;
alter table public.question_reports enable row level security;

-- Questions : lisibles en mode public, ou en mode comptes par un arbitre autorisé, ou par un admin.
-- (En mode mot de passe, elles ne passent QUE par questions_with_password.)
drop policy if exists "questions : lecture" on public.questions;
create policy "questions : lecture" on public.questions for select to anon, authenticated
  using (public.access_mode() = 'public'
         or (public.access_mode() = 'accounts' and public.is_allowed())
         or public.is_admin());

-- Réglages : lecture par tous, modification par les admins
drop policy if exists "réglages : lecture" on public.app_settings;
create policy "réglages : lecture" on public.app_settings for select to anon, authenticated using (true);
drop policy if exists "réglages : modification" on public.app_settings;
create policy "réglages : modification" on public.app_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Liste des arbitres : chacun voit sa ligne, les admins gèrent tout
drop policy if exists "liste : lecture" on public.allowed_emails;
create policy "liste : lecture" on public.allowed_emails for select to authenticated
  using (public.is_admin() or email = lower(coalesce(auth.jwt() ->> 'email', '')));
drop policy if exists "liste : ajout" on public.allowed_emails;
create policy "liste : ajout" on public.allowed_emails for insert to authenticated with check (public.is_admin());
drop policy if exists "liste : modification" on public.allowed_emails;
create policy "liste : modification" on public.allowed_emails for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "liste : suppression" on public.allowed_emails;
create policy "liste : suppression" on public.allowed_emails for delete to authenticated using (public.is_admin());

-- Mots de passe : gestion par les admins (ajout uniquement via add_access_password)
drop policy if exists "mots de passe : lecture" on public.access_passwords;
create policy "mots de passe : lecture" on public.access_passwords for select to authenticated using (public.is_admin());
drop policy if exists "mots de passe : modification" on public.access_passwords;
create policy "mots de passe : modification" on public.access_passwords for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "mots de passe : suppression" on public.access_passwords;
create policy "mots de passe : suppression" on public.access_passwords for delete to authenticated using (public.is_admin());

-- Signalements : envoyés via report_question, consultés et traités par les admins
drop policy if exists "signalements : lecture" on public.question_reports;
create policy "signalements : lecture" on public.question_reports for select to authenticated using (public.is_admin());
drop policy if exists "signalements : modification" on public.question_reports;
create policy "signalements : modification" on public.question_reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "signalements : suppression" on public.question_reports;
create policy "signalements : suppression" on public.question_reports for delete to authenticated using (public.is_admin());

-- access_attempts : aucune règle -> inaccessible depuis l'API

-- Droits de base (les règles RLS filtrent ensuite ligne par ligne)
revoke all on public.app_settings, public.questions, public.allowed_emails, public.access_passwords, public.access_attempts,
  public.question_reports from anon, authenticated;
grant select on public.app_settings, public.questions to anon, authenticated;
grant update (access_mode, updated_at) on public.app_settings to authenticated;
grant select, insert, update, delete on public.allowed_emails to authenticated;
grant select (id, label, active, created_at), update (label, active), delete on public.access_passwords to authenticated;
grant select (id, question_id, reason, comment, reporter_email, status, created_at), update (status), delete
  on public.question_reports to authenticated;

-- ---------------------------------------------------------------------
-- 4. PREMIER ADMINISTRATEUR : remplace l'adresse par la tienne, puis exécute cette ligne seule
-- ---------------------------------------------------------------------
-- insert into public.allowed_emails (email, full_name, is_admin) values ('ton.adresse@exemple.fr', 'Ton Nom', true);
