// Garde-fous de sécurité vérifiés à chaque push.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const schema = readFileSync("supabase/schema.sql", "utf8");
const TABLES = ["app_settings", "questions", "allowed_emails", "access_passwords", "access_attempts", "question_reports"];

test("RLS activé sur toutes les tables", () => {
  for (const t of TABLES) assert.match(schema, new RegExp(`alter table public\\.${t}\\s+enable row level security`), t);
});

test("les mots de passe sont hachés et leur empreinte n'est jamais exposée", () => {
  assert.match(schema, /crypt\(p_password, extensions\.gen_salt\('bf'/);
  assert.match(schema, /grant select \(id, label, active, created_at\)/);
  assert.doesNotMatch(schema, /grant[^;]*insert[^;]*on public\.access_passwords/i, "ajout direct interdit (passer par add_access_password)");
});

test("les essais de mot de passe sont limités", () => {
  assert.match(schema, /interval '15 minutes'\) >= 10/);
});

test("les signalements passent par report_question, sont limités et ne révèlent pas l'IP", () => {
  assert.doesNotMatch(schema, /grant[^;]*insert[^;]*on public\.question_reports/i, "ajout direct interdit");
  assert.match(schema, /interval '1 hour'\) >= 20/);
  assert.match(schema, /grant select \(id, question_id, reason, comment, reporter_email, status, created_at\)/);
  assert.match(schema, /char_length\(comment\) <= 500/);
});

test("le journal des essais n'est accessible par personne via l'API", () => {
  assert.doesNotMatch(schema, /grant[^;]*on public\.access_attempts/i);
  assert.doesNotMatch(schema, /create policy[^;]*on public\.access_attempts/i);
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

test("le site n'embarque aucune question", () => {
  const files = readdirSync("src", { recursive: true }).map((f) => `src/${f}`).filter((f) => f.endsWith(".js"));
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    assert.ok(!src.includes("Formation de départ") && !src.includes("questions.json"), f);
  }
});
