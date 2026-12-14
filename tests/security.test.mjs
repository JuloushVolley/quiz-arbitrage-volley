// Garde-fous de sécurité vérifiés à chaque push.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const schema = readFileSync("supabase/schema.sql", "utf8");
const TABLES = ["spaces", "questions", "access_passwords", "access_codes", "admin_codes", "question_reports", "access_attempts"];
const fn = (name) => {
  const start = schema.indexOf(`function public.${name}(`);
  assert.ok(start >= 0, `fonction ${name} introuvable`);
  return schema.slice(start, schema.indexOf("$$;", start));
};

test("RLS activé sur toutes les tables", () => {
  for (const t of TABLES) assert.match(schema, new RegExp(`alter table public\\.${t}\\s+enable row level security`), t);
});

test("aucun accès direct aux tables, sauf la lecture des questions quand un espace est public", () => {
  assert.match(schema, /grant select on public\.questions to anon, authenticated;/);
  const grants = [...schema.matchAll(/^grant [^;]* on public\.(\w+)/gim)].map((m) => m[1]);
  assert.deepEqual([...new Set(grants)], ["questions"], `droits sur : ${grants}`);
  assert.match(schema, /using \(public\.any_public_space\(\)\)/);
});

test("le mode comptes et la connexion par e-mail ont disparu", () => {
  assert.doesNotMatch(schema.replace(/drop [^;]*;/g, ""), /allowed_emails|is_admin\(\)|is_allowed\(\)|auth\.jwt/);
  assert.match(schema, /check \(access_mode in \('public', 'password', 'codes'\)\)/);
  assert.match(schema, /drop table public\.app_settings cascade;/);
});

test("chaque fonction d'administration vérifie le code administrateur", () => {
  const admins = [...schema.matchAll(/function public\.(admin_\w+)\(/g)].map((m) => m[1])
    .filter((n) => !["admin_id", "admin_denied", "admin_space"].includes(n));
  assert.ok(admins.length >= 18, `${admins.length} fonctions admin`);
  for (const name of admins) assert.match(fn(name), /public\.admin_id\(p_code\)/, name);
});

test("les codes admin, mots de passe et codes d'accès sont protégés contre les essais répétés", () => {
  assert.match(fn("too_many_attempts"), /interval '15 minutes'/);
  for (const name of ["admin_id", "questions_with_password", "questions_with_code"]) {
    assert.match(fn(name), /too_many_attempts\(\)/, name);
    assert.match(fn(name), /log_failed_attempt\(\)/, name);
  }
});

test("codes admin et mots de passe sont hachés (bcrypt) ; le premier code admin ne se crée pas depuis le site", () => {
  assert.match(fn("create_admin_code"), /crypt\(v_code, extensions\.gen_salt\('bf'/);
  assert.match(fn("admin_add_password"), /crypt\(p_password, extensions\.gen_salt\('bf'/);
  const granted = schema.slice(schema.indexOf("grant execute on function"), schema.indexOf("to anon, authenticated;", schema.indexOf("grant execute on function")));
  for (const hidden of ["create_admin_code", "admin_id(", "too_many_attempts", "log_failed_attempt", "all_questions_json"])
    assert.ok(!granted.includes(`public.${hidden}`), `${hidden} ne doit pas être accessible depuis le site`);
  assert.match(fn("admin_set_admin_active"), /p_id = v_me/);
  assert.match(fn("admin_delete_admin"), /p_id = v_me/);
});

test("les listes renvoyées à l'admin n'exposent pas les empreintes", () => {
  assert.doesNotMatch(fn("admin_passwords"), /'hash'/);
  assert.doesNotMatch(fn("admin_admins"), /'hash'/);
});

test("les signalements sont limités et bornés", () => {
  assert.match(fn("report_question"), /interval '1 hour'\) >= 20/);
  assert.match(schema, /char_length\(comment\) <= 500/);
});

test("aucune clé secrète dans le code", () => {
  const dirs = ["src", "scripts", "tests"].filter(existsSync);
  const files = dirs.flatMap((d) => readdirSync(d, { recursive: true }).map((f) => `${d}/${f}`)).filter((f) => /\.(m?js|html|json)$/.test(f));
  for (const f of files) {
    const src = readFileSync(f, "utf8").replace(/\/\/.*$/gm, "");
    assert.ok(!/sb_secret_[A-Za-z0-9]{8,}/.test(src), `clé secrète dans ${f}`);
    assert.ok(!/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\./.test(src), `jeton JWT dans ${f}`);
  }
});

test("la banque de questions et l'import SQL sont exclus de git", () => {
  const ignore = readFileSync(".gitignore", "utf8").split(/\r?\n/);
  for (const entry of ["content/", "build/", ".env"]) assert.ok(ignore.includes(entry), entry);
});

test("le site n'embarque aucune question ni connexion Supabase Auth", () => {
  const files = readdirSync("src", { recursive: true }).map((f) => `src/${f}`).filter((f) => f.endsWith(".js"));
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    assert.ok(!src.includes("Formation de départ") && !src.includes("questions.json"), f);
    assert.ok(!/signInWithOtp|auth\.getSession|onAuthStateChange/.test(src), `Supabase Auth encore utilisé dans ${f}`);
  }
});

test("inscription : demande publique, validation réservée à l'administration", () => {
  const sql = readFileSync("supabase/schema.sql", "utf8");
  assert.match(sql, /function public\.request_access\(p_full_name text, p_email text, p_consent boolean, p_space text default 'cra'\)/);
  assert.match(sql, /public\.request_access\(text, text, boolean, text\),[^;]*to anon, authenticated;/);
  assert.match(sql, /insert into public\.access_codes \(code, full_name, email, active, status, requested_at, request_ip_hash, space\)\s+values \(v_code, v_name, v_email, false, 'pending'/);
  assert.match(sql, /if v_row\.status = 'pending' then return/);
});

test("anti-partage : 2 appareils maximum par accès", () => {
  const sql = readFileSync("supabase/schema.sql", "utf8");
  assert.match(sql, /function public\.questions_with_code\(p_code text, p_device text, p_space text default 'cra'\)/);
  assert.match(sql, /max_devices constant int := 2;/);
  assert.match(sql, /drop function if exists public\.questions_with_code\(text\);/);
  assert.match(sql, /alter table public\.access_devices\s+enable row level security;/);
  assert.match(sql, /public\.admin_reset_devices\(text, bigint\),[^;]*to anon, authenticated;/);
});

test("CRA / CDA : chaque fonction d'administration est limitée à l'espace du code admin", () => {
  const admins = [...schema.matchAll(/function public\.(admin_\w+)\(/g)].map((m) => m[1])
    .filter((n) => !["admin_id", "admin_denied", "admin_space"].includes(n));
  for (const name of admins) {
    const body = fn(name);
    assert.match(body, /v_space\s+text := public\.admin_space\(v_me\)/, `${name} : espace non déterminé`);
    // toute lecture/écriture d'une table cloisonnée doit filtrer (ou insérer) avec l'espace du code admin
    for (const stmt of body.split(";").filter((x) => /public\.(access_codes|access_passwords|question_reports|admin_codes|spaces)\b/.test(x)
      && /\b(select|update|delete|insert)\b/i.test(x) && !/set last_used_at = now\(\) where id = v_me/.test(x)))
      assert.match(stmt, /space = v_space|id = v_space|v_space\)|a\.space|admin_space/, `${name} : requête non cloisonnée :\n${stmt.trim()}`);
  }
  assert.match(fn("admin_login"), /v_space is distinct from p_space/);
});

test("CRA / CDA : les fonctions du quiz vérifient l'espace du site", () => {
  for (const name of ["questions_with_password", "questions_with_code", "request_access"]) {
    assert.match(fn(name), /p_space text default 'cra'/, name);
    assert.match(fn(name), /public\.access_mode\(p_space\) is distinct from/, name);
  }
  assert.match(fn("questions_with_password"), /space = p_space/);
  assert.match(fn("questions_with_code"), /and space = p_space/);
  assert.match(fn("request_access"), /email = v_email and space = p_space/);
  assert.match(fn("report_question"), /select 1 from public\.spaces where id = p_space/);
  assert.match(schema, /create unique index if not exists access_codes_space_email on public\.access_codes \(space, email\)/);
});
