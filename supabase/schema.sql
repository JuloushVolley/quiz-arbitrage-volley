-- =====================================================================
-- Quiz arbitrage volley — base Supabase
-- À exécuter dans Supabase : SQL Editor -> New query -> coller -> Run
-- Le script peut être relancé sans perte de données (il met aussi à jour les anciennes versions).
--
-- Deux espaces partagent la même banque de questions : « cra » (site principal) et « cda » (site /cda/).
-- Tout le reste est cloisonné par espace : mode d'accès, mots de passe, inscriptions, signalements et codes
-- administrateur. Un code admin CDA ne voit et ne modifie que l'espace CDA, et inversement.
--
-- Principe de sécurité : aucune table n'est accessible directement depuis le site, sauf la lecture des
-- questions en mode public. Tout le reste passe par des fonctions qui vérifient un mot de passe, un code
-- d'accès ou un code administrateur, avec limitation des essais.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------

-- Espaces (CRA, CDA…) : chacun a son propre mode d'accès. Pour un nouvel espace : insérer une ligne ici.
create table if not exists public.spaces (
  id          text primary key check (id ~ '^[a-z0-9-]{2,20}$'),
  label       text not null,
  access_mode text not null default 'codes' check (access_mode in ('public', 'password', 'codes')),
  updated_at  timestamptz not null default now()
);
insert into public.spaces (id, label, access_mode) values
  ('cra', 'Commission Régionale d''Arbitrage', 'public'),
  ('cda', 'Commission Départementale d''Arbitrage', 'codes')       -- fermé tant que la CDA n'a rien réglé
on conflict (id) do nothing;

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
  is_vf       boolean not null default false,
  diagram     jsonb                    -- schéma du terrain (facultatif)
);
alter table public.questions add column if not exists diagram jsonb;

-- Mode « mot de passe » : mots de passe partagés, hachés (bcrypt), un par groupe possible
create table if not exists public.access_passwords (
  id          bigint generated always as identity primary key,
  label       text not null,
  hash        text not null,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Mode « codes d'accès » : un code personnel par arbitre
create table if not exists public.access_codes (
  id           bigint generated always as identity primary key,
  code         text not null unique check (code ~ '^[2-9A-HJ-NP-Z]{8}$'),   -- 8 caractères sans 0/O/1/I/L
  full_name    text,
  email        text check (email = lower(email)),
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz,
  use_count    integer not null default 0
);
alter table public.access_codes add column if not exists sent_at timestamptz;
-- Demandes d'inscription : la personne demande un accès depuis le site, l'administration valide ou refuse
alter table public.access_codes add column if not exists status text not null default 'approved';
alter table public.access_codes add column if not exists requested_at timestamptz;
alter table public.access_codes add column if not exists request_ip_hash text;
do $$ begin
  alter table public.access_codes add constraint access_codes_status check (status in ('pending', 'approved', 'rejected'));
exception when duplicate_object then null; end $$;

-- Codes administrateur (hachés) : donnent accès à la page Administration
create table if not exists public.admin_codes (
  id           bigint generated always as identity primary key,
  label        text not null,
  hash         text not null,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz
);

-- Signalements d'erreurs sur les questions
create table if not exists public.question_reports (
  id             bigint generated always as identity primary key,
  question_id    text not null references public.questions (id) on delete cascade,
  reason         text not null check (reason in ('answer', 'ambiguous', 'explanation', 'typo', 'other')),
  comment        text check (char_length(comment) <= 500),
  reporter_email text,                       -- inutilisé depuis la suppression du mode comptes
  ip_hash        text not null,              -- empreinte de l'adresse IP, uniquement pour limiter les abus
  status         text not null default 'open' check (status in ('open', 'done')),
  created_at     timestamptz not null default now()
);
create index if not exists question_reports_status on public.question_reports (status, created_at desc);

-- Appareils autorisés par accès (2 maximum) : identifiant aléatoire du navigateur, stocké haché
create table if not exists public.access_devices (
  id           bigint generated always as identity primary key,
  code_id      bigint not null references public.access_codes (id) on delete cascade,
  device_hash  text not null,
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (code_id, device_hash)
);
alter table public.access_codes add column if not exists refused_devices integer not null default 0;
alter table public.access_codes add column if not exists last_refused_at timestamptz;

create table if not exists public.access_attempts (
  id  bigint generated always as identity primary key,
  ip  text not null,
  at  timestamptz not null default now()
);
create index if not exists access_attempts_ip_at on public.access_attempts (ip, at);

-- Cloisonnement par espace (les données existantes appartiennent à la CRA)
alter table public.access_passwords add column if not exists space text not null default 'cra' references public.spaces (id);
alter table public.access_codes     add column if not exists space text not null default 'cra' references public.spaces (id);
alter table public.admin_codes      add column if not exists space text not null default 'cra' references public.spaces (id);
alter table public.question_reports add column if not exists space text not null default 'cra' references public.spaces (id);
-- une même adresse peut avoir un accès CRA et un accès CDA, mais une seule demande par espace
drop index if exists public.access_codes_email;
create unique index if not exists access_codes_space_email on public.access_codes (space, email) where email is not null;
create index if not exists question_reports_space on public.question_reports (space, status, created_at desc);

-- ---------------------------------------------------------------------
-- 2. Mise à jour des anciennes versions (mode comptes et connexion par e-mail supprimés)
-- ---------------------------------------------------------------------
drop table if exists public.allowed_emails cascade;
drop function if exists public.is_admin() cascade;
drop function if exists public.is_allowed() cascade;
drop function if exists public.add_access_password(text, text);
drop function if exists public.generate_access_codes(jsonb);
drop function if exists public.regenerate_access_code(bigint);
drop function if exists public.normalize_code(text);   -- ancienne version à un argument (appel ambigu sinon)
-- Ancien réglage unique (app_settings) : son mode devient celui de l'espace CRA, puis la table disparaît
do $$ begin
  if to_regclass('public.app_settings') is not null then
    update public.spaces s set access_mode = a.access_mode, updated_at = now()
    from public.app_settings a where s.id = 'cra' and a.access_mode in ('public', 'password', 'codes');
    drop table public.app_settings cascade;
  end if;
end $$;
-- Anciennes signatures sans espace (remplacées par des versions avec p_space, 'cra' par défaut :
-- un site CRA pas encore redéployé continue de fonctionner)
drop function if exists public.access_mode() cascade;      -- emporte l'ancienne règle de lecture des questions
drop function if exists public.questions_with_password(text);
drop function if exists public.questions_with_code(text, text);
drop function if exists public.request_access(text, text, boolean);
drop function if exists public.report_question(text, text, text);
drop function if exists public.admin_login(text);
drop function if exists public.create_admin_code(text);

-- ---------------------------------------------------------------------
-- 3. Fonctions utilitaires
-- ---------------------------------------------------------------------

-- Mode d'accès d'un espace (null si l'espace n'existe pas)
create or replace function public.access_mode(p_space text default 'cra') returns text
language sql stable security definer set search_path = public as $$
  select access_mode from public.spaces where id = p_space;
$$;

-- Vrai si au moins un espace est en mode public (les questions sont communes : lecture directe autorisée)
create or replace function public.any_public_space() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.spaces where access_mode = 'public');
$$;

-- Adresse IP du visiteur (transmise par l'API Supabase), pour limiter les essais
create or replace function public.client_ip() returns text
language sql stable as $$
  select coalesce(
    split_part(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ',', 1),
    'inconnue');
$$;

-- Vrai si cette adresse IP a fait 10 erreurs ou plus ces 15 dernières minutes
create or replace function public.too_many_attempts() returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) >= 10 from public.access_attempts
  where ip = public.client_ip() and at > now() - interval '15 minutes';
$$;

create or replace function public.log_failed_attempt() returns void
language sql volatile security definer set search_path = public as $$
  insert into public.access_attempts (ip) values (public.client_ip());
  delete from public.access_attempts where at < now() - interval '1 day';
$$;

-- Accepte « VB-7K3M-Q9TX », « vb7k3mq9tx », « ADM-XXXX-… »… et garde uniquement les caractères utiles
create or replace function public.normalize_code(p_code text, p_prefix text default 'VB') returns text
language sql immutable as $$
  select case when left(c, length(p_prefix)) = p_prefix and length(c) > 8 then substr(c, length(p_prefix) + 1) else c end
  from (select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) as c) t;
$$;

-- Chaîne aléatoire sans caractères ambigus (0/O/1/I/L)
create or replace function public.random_code(p_length integer) returns text
language plpgsql volatile set search_path = public, extensions as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  b bytea := extensions.gen_random_bytes(p_length);
  c text := '';
begin
  for i in 0..p_length - 1 loop c := c || substr(alphabet, (get_byte(b, i) % 31) + 1, 1); end loop;
  return c;
end;
$$;

create or replace function public.new_access_code() returns text
language plpgsql volatile set search_path = public as $$
declare c text;
begin
  loop
    c := public.random_code(8);
    exit when not exists (select 1 from public.access_codes where code = c);
  end loop;
  return c;
end;
$$;

-- Toutes les questions au format JSON (pour les modes mot de passe et codes)
create or replace function public.all_questions_json() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'family', family, 'theme', theme, 'question', question, 'options', options,
    'explanation', explanation, 'reference', reference, 'is_vf', is_vf, 'diagram', diagram) order by position), '[]'::jsonb)
  from public.questions;
$$;

-- ---------------------------------------------------------------------
-- 4. Fonctions appelées par le quiz
-- ---------------------------------------------------------------------

-- Mode « mot de passe ». Réponse : {"ok": true, "questions": [...]} ou {"ok": false, "reason": "wrong" | "throttled" | "mode"}
create or replace function public.questions_with_password(p_password text, p_space text default 'cra') returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  if public.access_mode(p_space) is distinct from 'password' then return jsonb_build_object('ok', false, 'reason', 'mode'); end if;
  if public.too_many_attempts() then return jsonb_build_object('ok', false, 'reason', 'throttled'); end if;
  if p_password is null or not exists (
       select 1 from public.access_passwords
       where active and space = p_space and hash = extensions.crypt(p_password, hash)) then
    perform public.log_failed_attempt();
    return jsonb_build_object('ok', false, 'reason', 'wrong');
  end if;
  return jsonb_build_object('ok', true, 'questions', public.all_questions_json());
end;
$$;

-- Mode « codes d'accès ». Réponse : {"ok": true, "code_id": 12, "name": "Prénom Nom", "questions": [...]} ou {"ok": false, "reason": ...}
drop function if exists public.questions_with_code(text);   -- remplacée par la version avec appareil
-- Réponse en échec : reason = "wrong" | "pending" | "rejected" | "devices_full" | "device" | "throttled" | "mode"
create or replace function public.questions_with_code(p_code text, p_device text, p_space text default 'cra') returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  max_devices constant int := 2;
  v_row  public.access_codes;
  v_hash text;
begin
  if public.access_mode(p_space) is distinct from 'codes' then return jsonb_build_object('ok', false, 'reason', 'mode'); end if;
  if public.too_many_attempts() then return jsonb_build_object('ok', false, 'reason', 'throttled'); end if;
  -- un code d'un autre espace est traité comme un code inconnu
  select * into v_row from public.access_codes where code = public.normalize_code(p_code) and space = p_space;
  if not found then
    perform public.log_failed_attempt();
    return jsonb_build_object('ok', false, 'reason', 'wrong');
  end if;
  -- demande d'inscription pas encore traitée ou refusée : pas d'essai compté (le site vérifie régulièrement)
  if v_row.status = 'pending' then return jsonb_build_object('ok', false, 'reason', 'pending', 'name', v_row.full_name); end if;
  if v_row.status = 'rejected' then return jsonb_build_object('ok', false, 'reason', 'rejected'); end if;
  if not v_row.active then return jsonb_build_object('ok', false, 'reason', 'wrong'); end if;

  -- appareil : identifiant aléatoire du navigateur (32 à 64 caractères hexadécimaux), conservé haché
  if coalesce(p_device, '') !~ '^[0-9a-f]{32,64}$' then return jsonb_build_object('ok', false, 'reason', 'device'); end if;
  v_hash := encode(extensions.digest(p_device, 'sha256'), 'hex');
  perform pg_advisory_xact_lock(v_row.id);                -- deux appareils en même temps : pas de 3e place par erreur
  if exists (select 1 from public.access_devices where code_id = v_row.id and device_hash = v_hash) then
    update public.access_devices set last_seen_at = now() where code_id = v_row.id and device_hash = v_hash;
  elsif (select count(*) from public.access_devices where code_id = v_row.id) < max_devices then
    insert into public.access_devices (code_id, device_hash) values (v_row.id, v_hash);
  else
    update public.access_codes set refused_devices = refused_devices + 1, last_refused_at = now() where id = v_row.id;
    return jsonb_build_object('ok', false, 'reason', 'devices_full', 'max', max_devices);
  end if;

  update public.access_codes set last_used_at = now(), use_count = use_count + 1 where id = v_row.id;
  return jsonb_build_object('ok', true, 'code_id', v_row.id, 'name', v_row.full_name, 'questions', public.all_questions_json());
end;
$$;

-- Demande d'inscription (mode « codes »). Renvoie la clé personnelle, gardée par le navigateur du demandeur.
-- Réponse : {"ok": true, "code": "7K3MQ9TX"} ou {"ok": false, "reason": "mode" | "invalid" | "consent" | "exists" | "throttled" | "full"}
create or replace function public.request_access(p_full_name text, p_email text, p_consent boolean, p_space text default 'cra') returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_name  text := nullif(left(regexp_replace(trim(coalesce(p_full_name, '')), '\s+', ' ', 'g'), 80), '');
  v_email text := lower(trim(coalesce(p_email, '')));
  v_hash  text := encode(extensions.digest(public.client_ip(), 'sha256'), 'hex');
  v_code  text;
begin
  if public.access_mode(p_space) is distinct from 'codes' then return jsonb_build_object('ok', false, 'reason', 'mode'); end if;
  if public.too_many_attempts() then return jsonb_build_object('ok', false, 'reason', 'throttled'); end if;
  if not coalesce(p_consent, false) then return jsonb_build_object('ok', false, 'reason', 'consent'); end if;
  if v_name is null or char_length(v_name) < 3 or char_length(v_email) > 120
     or v_email !~ '^[^@\s]+@[^@\s]+\.[a-z]{2,}$' then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;
  if (select count(*) from public.access_codes where request_ip_hash = v_hash and requested_at > now() - interval '1 hour') >= 5 then
    return jsonb_build_object('ok', false, 'reason', 'throttled');
  end if;
  if (select count(*) from public.access_codes where status = 'pending' and space = p_space) >= 1000 then
    return jsonb_build_object('ok', false, 'reason', 'full');
  end if;
  if exists (select 1 from public.access_codes where email = v_email and space = p_space) then
    return jsonb_build_object('ok', false, 'reason', 'exists');
  end if;
  v_code := public.new_access_code();
  insert into public.access_codes (code, full_name, email, active, status, requested_at, request_ip_hash, space)
  values (v_code, v_name, v_email, false, 'pending', now(), v_hash, p_space);
  return jsonb_build_object('ok', true, 'code', v_code);
end;
$$;

-- Signaler une question. Réponse : {"ok": true} ou {"ok": false, "reason": "unknown" | "invalid" | "throttled"}
create or replace function public.report_question(p_question_id text, p_reason text, p_comment text, p_space text default 'cra') returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_hash text := encode(extensions.digest(public.client_ip(), 'sha256'), 'hex');
begin
  if not exists (select 1 from public.questions where id = p_question_id) then
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;
  if p_reason is null or p_reason not in ('answer', 'ambiguous', 'explanation', 'typo', 'other')
     or not exists (select 1 from public.spaces where id = p_space) then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;
  if (select count(*) from public.question_reports where ip_hash = v_hash and created_at > now() - interval '1 hour') >= 20 then
    return jsonb_build_object('ok', false, 'reason', 'throttled');
  end if;
  insert into public.question_reports (question_id, reason, comment, ip_hash, space)
  values (p_question_id, p_reason, nullif(left(trim(coalesce(p_comment, '')), 500), ''), v_hash, p_space);
  return jsonb_build_object('ok', true);
end;
$$;

-- ---------------------------------------------------------------------
-- 5. Administration : chaque fonction vérifie le code administrateur (avec limitation des essais)
--    et n'agit QUE sur l'espace de ce code (v_space) : la CDA ne voit pas la CRA, et inversement.
--    Réponse : {"ok": true, "data": ...} ou {"ok": false, "reason": "auth" | "throttled" | "invalid" | ...}
-- ---------------------------------------------------------------------

-- Identifiant du code admin valide, ou null (et l'erreur est journalisée)
create or replace function public.admin_id(p_code text) returns bigint
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_id bigint;
begin
  if public.too_many_attempts() then return null; end if;
  select id into v_id from public.admin_codes
  where active and hash = extensions.crypt(public.normalize_code(p_code, 'ADM'), hash) limit 1;
  if v_id is null then perform public.log_failed_attempt(); end if;
  return v_id;
end;
$$;

-- Espace d'un code admin (null si code inconnu)
create or replace function public.admin_space(p_id bigint) returns text
language sql stable security definer set search_path = public as $$
  select space from public.admin_codes where id = p_id;
$$;

create or replace function public.admin_denied() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('ok', false, 'reason', case when public.too_many_attempts() then 'throttled' else 'auth' end);
$$;

-- Crée un code administrateur pour un espace et renvoie le code en clair (une seule fois).
-- Non accessible depuis le site : utilisé par admin_add_admin, et dans le SQL Editor pour le premier administrateur
-- de chaque espace : select public.create_admin_code('Nom', 'cda');
create or replace function public.create_admin_code(p_label text, p_space text default 'cra') returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_code text := public.random_code(16);
begin
  insert into public.admin_codes (label, hash, space)
  values (coalesce(nullif(trim(p_label), ''), 'Administrateur'), extensions.crypt(v_code, extensions.gen_salt('bf', 10)), p_space);
  return 'ADM-' || substr(v_code, 1, 4) || '-' || substr(v_code, 5, 4) || '-' || substr(v_code, 9, 4) || '-' || substr(v_code, 13, 4);
end;
$$;

-- Connexion à la page Administration d'un site : le code doit appartenir à l'espace de ce site
create or replace function public.admin_login(p_code text, p_space text default 'cra') returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  if v_space is distinct from p_space then return jsonb_build_object('ok', false, 'reason', 'space'); end if;
  update public.admin_codes set last_used_at = now() where id = v_me;
  return jsonb_build_object('ok', true, 'data', (select jsonb_build_object('id', a.id, 'label', a.label, 'space', a.space,
    'mode', s.access_mode) from public.admin_codes a join public.spaces s on s.id = a.space where a.id = v_me));
end;
$$;

create or replace function public.admin_set_mode(p_code text, p_mode text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  if p_mode not in ('public', 'password', 'codes') then return jsonb_build_object('ok', false, 'reason', 'invalid'); end if;
  update public.spaces set access_mode = p_mode, updated_at = now() where id = v_space;
  return jsonb_build_object('ok', true, 'data', p_mode);
end;
$$;

-- Signalements de l'espace, avec l'énoncé et la bonne réponse actuelle de chaque question
create or replace function public.admin_reports(p_code text, p_status text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  return jsonb_build_object('ok', true, 'data', coalesce((
    select jsonb_agg(jsonb_build_object('id', r.id, 'question_id', r.question_id, 'reason', r.reason, 'comment', r.comment,
      'status', r.status, 'created_at', r.created_at, 'question', q.question, 'answer', q.options ->> 0, 'reference', q.reference)
      order by r.created_at desc)
    from public.question_reports r left join public.questions q on q.id = r.question_id
    where r.status = p_status and r.space = v_space), '[]'::jsonb));
end;
$$;

create or replace function public.admin_set_report_status(p_code text, p_question_id text, p_status text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  if p_status not in ('open', 'done') then return jsonb_build_object('ok', false, 'reason', 'invalid'); end if;
  update public.question_reports set status = p_status
  where question_id = p_question_id and status <> p_status and space = v_space;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_delete_report(p_code text, p_id bigint) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  delete from public.question_reports where id = p_id and space = v_space;
  return jsonb_build_object('ok', true);
end;
$$;

-- Mots de passe partagés
create or replace function public.admin_passwords(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  return jsonb_build_object('ok', true, 'data', coalesce((select jsonb_agg(jsonb_build_object(
    'id', id, 'label', label, 'active', active, 'created_at', created_at) order by created_at)
    from public.access_passwords where space = v_space), '[]'::jsonb));
end;
$$;

create or replace function public.admin_add_password(p_code text, p_label text, p_password text) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  if length(coalesce(p_password, '')) < 10 then return jsonb_build_object('ok', false, 'reason', 'too_short'); end if;
  insert into public.access_passwords (label, hash, space)
  values (coalesce(nullif(trim(p_label), ''), 'Sans nom'), extensions.crypt(p_password, extensions.gen_salt('bf', 10)), v_space);
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_set_password_active(p_code text, p_id bigint, p_active boolean) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  update public.access_passwords set active = p_active where id = p_id and space = v_space;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_delete_password(p_code text, p_id bigint) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  delete from public.access_passwords where id = p_id and space = v_space;
  return jsonb_build_object('ok', true);
end;
$$;

-- Codes d'accès personnels
create or replace function public.admin_codes_list(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  return jsonb_build_object('ok', true, 'data', coalesce((select jsonb_agg(jsonb_build_object(
    'id', id, 'code', code, 'full_name', full_name, 'email', email, 'active', active, 'created_at', created_at,
    'last_used_at', last_used_at, 'use_count', use_count, 'sent_at', sent_at, 'status', status, 'requested_at', requested_at,
    'devices', (select count(*) from public.access_devices d where d.code_id = c.id),
    'refused_devices', refused_devices, 'last_refused_at', last_refused_at)
    order by (status = 'pending') desc, requested_at desc nulls last, full_name nulls last, id)
    from public.access_codes c where space = v_space), '[]'::jsonb));
end;
$$;

-- Crée des codes pour [{"email": "...", "full_name": "..."}] ; les adresses ayant déjà un code dans l'espace sont ignorées
create or replace function public.admin_generate_codes(p_code text, p_people jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  v_me     bigint := public.admin_id(p_code);
  v_space  text := public.admin_space(v_me);
  v_person jsonb;
  v_email  text;
  v_count  integer := 0;
begin
  if v_me is null then return public.admin_denied(); end if;
  if jsonb_typeof(p_people) <> 'array' or jsonb_array_length(p_people) > 2000 then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;
  for v_person in select * from jsonb_array_elements(p_people) loop
    v_email := nullif(lower(trim(coalesce(v_person ->> 'email', ''))), '');
    continue when v_email is not null and exists (select 1 from public.access_codes where email = v_email and space = v_space);
    insert into public.access_codes (code, full_name, email, space)
    values (public.new_access_code(), nullif(trim(coalesce(v_person ->> 'full_name', '')), ''), v_email, v_space);
    v_count := v_count + 1;
  end loop;
  return jsonb_build_object('ok', true, 'data', v_count);
end;
$$;

-- Remplace le code d'une personne (l'ancien cesse immédiatement de fonctionner)
create or replace function public.admin_regenerate_code(p_code text, p_id bigint) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  update public.access_codes set code = public.new_access_code(), use_count = 0, last_used_at = null, sent_at = null,
    refused_devices = 0, last_refused_at = null where id = p_id and space = v_space;
  if not found then return jsonb_build_object('ok', false, 'reason', 'invalid'); end if;
  delete from public.access_devices where code_id = p_id;
  return jsonb_build_object('ok', true);
end;
$$;

-- Libère les appareils d'un accès (changement de téléphone…) : les 2 prochains appareils seront acceptés
create or replace function public.admin_reset_devices(p_code text, p_id bigint) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  update public.access_codes set refused_devices = 0, last_refused_at = null where id = p_id and space = v_space;
  if not found then return jsonb_build_object('ok', false, 'reason', 'invalid'); end if;
  delete from public.access_devices where code_id = p_id;
  return jsonb_build_object('ok', true);
end;
$$;

-- Modifie un code : {"active": true|false} et/ou {"sent": true} (enregistre la date d'envoi)
create or replace function public.admin_update_code(p_code text, p_id bigint, p_patch jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  if p_patch ? 'status' and p_patch ->> 'status' not in ('approved', 'rejected') then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;
  update public.access_codes set
    status  = coalesce(p_patch ->> 'status', status),
    active  = case p_patch ->> 'status' when 'approved' then true when 'rejected' then false
                else coalesce((p_patch ->> 'active')::boolean, active) end,
    sent_at = case when (p_patch ->> 'sent')::boolean then now() else sent_at end
  where id = p_id and space = v_space;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_delete_code(p_code text, p_id bigint) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  delete from public.access_codes where id = p_id and space = v_space;
  return jsonb_build_object('ok', true);
end;
$$;

-- Codes administrateur (de l'espace uniquement)
create or replace function public.admin_admins(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  return jsonb_build_object('ok', true, 'data', coalesce((select jsonb_agg(jsonb_build_object(
    'id', id, 'label', label, 'active', active, 'created_at', created_at, 'last_used_at', last_used_at) order by id)
    from public.admin_codes where space = v_space), '[]'::jsonb));
end;
$$;

create or replace function public.admin_add_admin(p_code text, p_label text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  return jsonb_build_object('ok', true, 'data', public.create_admin_code(p_label, v_space));
end;
$$;

-- Active/désactive ou supprime un code admin. Impossible sur son propre code (pas de verrouillage accidentel).
create or replace function public.admin_set_admin_active(p_code text, p_id bigint, p_active boolean) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  if p_id = v_me then return jsonb_build_object('ok', false, 'reason', 'self'); end if;
  update public.admin_codes set active = p_active where id = p_id and space = v_space;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_delete_admin(p_code text, p_id bigint) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me bigint := public.admin_id(p_code); v_space text := public.admin_space(v_me);
begin
  if v_me is null then return public.admin_denied(); end if;
  if p_id = v_me then return jsonb_build_object('ok', false, 'reason', 'self'); end if;
  delete from public.admin_codes where id = p_id and space = v_space;
  return jsonb_build_object('ok', true);
end;
$$;

-- ---------------------------------------------------------------------
-- 6. Droits
-- ---------------------------------------------------------------------

-- Fonctions : tout est fermé par défaut, puis on ouvre uniquement ce que le site appelle
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;

grant execute on function
  public.access_mode(text),
  public.questions_with_password(text, text),
  public.questions_with_code(text, text, text),
  public.report_question(text, text, text, text),
  public.admin_login(text, text),
  public.admin_set_mode(text, text),
  public.admin_reports(text, text),
  public.admin_set_report_status(text, text, text),
  public.admin_delete_report(text, bigint),
  public.admin_passwords(text),
  public.admin_add_password(text, text, text),
  public.admin_set_password_active(text, bigint, boolean),
  public.admin_delete_password(text, bigint),
  public.request_access(text, text, boolean, text),
  public.admin_codes_list(text),
  public.admin_generate_codes(text, jsonb),
  public.admin_regenerate_code(text, bigint),
  public.admin_reset_devices(text, bigint),
  public.admin_update_code(text, bigint, jsonb),
  public.admin_delete_code(text, bigint),
  public.admin_admins(text),
  public.admin_add_admin(text, text),
  public.admin_set_admin_active(text, bigint, boolean),
  public.admin_delete_admin(text, bigint)
to anon, authenticated;

-- Tables : RLS partout, aucun accès direct sauf la lecture des questions quand un espace est en mode public
alter table public.spaces           enable row level security;
alter table public.questions        enable row level security;
alter table public.access_passwords enable row level security;
alter table public.access_codes     enable row level security;
alter table public.admin_codes      enable row level security;
alter table public.question_reports enable row level security;
alter table public.access_attempts  enable row level security;
alter table public.access_devices   enable row level security;

do $$
declare p record;
begin -- supprime les anciennes règles (versions précédentes)
  for p in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- Les questions sont communes aux espaces : si l'un d'eux est public, elles sont lisibles par tous.
create policy "questions : lecture si un espace est public" on public.questions for select to anon, authenticated
  using (public.any_public_space());
grant execute on function public.any_public_space() to anon, authenticated;

revoke all on public.spaces, public.questions, public.access_passwords, public.access_codes,
  public.admin_codes, public.question_reports, public.access_attempts, public.access_devices from anon, authenticated;
grant select on public.questions to anon, authenticated;

-- ---------------------------------------------------------------------
-- 7. PREMIER CODE ADMINISTRATEUR DE CHAQUE ESPACE
--    Exécute la ligne voulue seule (avec le nom) : le résultat affiche le code ADM-XXXX-XXXX-XXXX-XXXX.
--    Note-le immédiatement : il est stocké chiffré et ne pourra plus être affiché.
--    Un code CRA ne donne accès qu'à l'administration CRA, un code CDA qu'à celle de la CDA.
-- ---------------------------------------------------------------------
-- select public.create_admin_code('Ton Nom', 'cra');
-- select public.create_admin_code('Nom du responsable CDA', 'cda');
