import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OK = { SUPABASE_URL: "https://demo.supabase.co", SUPABASE_PUBLISHABLE_KEY: "sb_publishable_demo" };
const build = (vars) => {
  const out = mkdtempSync(join(tmpdir(), "quiz-"));
  execFileSync(process.execPath, ["scripts/build.mjs"], { env: { PATH: process.env.PATH, ...vars, OUT_DIR: out }, stdio: "pipe" });
  return out;
};
const files = (dir) => readdirSync(dir, { recursive: true }).map(String);

test("le build produit le site sans aucune question", () => {
  const out = build(OK);
  for (const f of ["index.html", "admin.html", "js/main.js", "js/admin.js", ".nojekyll"]) assert.ok(existsSync(join(out, f)), f);
  assert.ok(!existsSync(join(out, "data")));
  const all = files(out).filter((f) => /\.(js|html)$/.test(f)).map((f) => readFileSync(join(out, f), "utf8")).join("\n");
  assert.ok(!all.includes("Formation de départ"), "un texte de question a fuité dans le site");
  const cfg = readFileSync(join(out, "js/config.js"), "utf8");
  assert.match(cfg, /https:\/\/demo\.supabase\.co/);
  assert.match(cfg, /sb_publishable_demo/);
});

test("le build refuse une clé secrète ou une configuration incomplète", () => {
  assert.throws(() => build({ ...OK, SUPABASE_PUBLISHABLE_KEY: "sb_secret_abc" }));
  const jwt = (role) => ["e30", Buffer.from(JSON.stringify({ role })).toString("base64url"), "sig"].join(".");
  assert.throws(() => build({ ...OK, SUPABASE_PUBLISHABLE_KEY: jwt("service_role") }));
  assert.doesNotThrow(() => build({ ...OK, SUPABASE_PUBLISHABLE_KEY: jwt("anon") }));
  assert.throws(() => build({ SUPABASE_PUBLISHABLE_KEY: "x" }));
  assert.throws(() => build({ SUPABASE_URL: "https://demo.supabase.co" }));
});

test("chaque module et chaque fichier référencé existe", () => {
  const out = build(OK);
  for (const f of files(out).filter((f) => f.endsWith(".js"))) {
    const src = readFileSync(join(out, f), "utf8");
    for (const [, spec] of src.matchAll(/(?:from|import\()\s*["'](\.[^"']+)["']/g))
      assert.ok(existsSync(join(out, f, "..", spec)), `${f} importe ${spec} introuvable`);
  }
  for (const page of ["index.html", "admin.html"]) {
    const html = readFileSync(join(out, page), "utf8");
    for (const [, ref] of html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+|admin\.html|index\.html)"/g))
      assert.ok(existsSync(join(out, ref)), `${page} → ${ref}`);
  }
});

test("chaque id utilisé par le code existe dans les pages HTML", () => {
  const out = build(OK);
  const check = (page, scripts) => {
    const html = readFileSync(join(out, page), "utf8");
    const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
    for (const s of scripts) {
      const src = readFileSync(join(out, s), "utf8");
      for (const [, id] of src.matchAll(/\$\("([A-Za-z0-9_-]+)"\)/g))
        if (!["force"].includes(id)) assert.ok(ids.has(id), `${s} utilise #${id}, absent de ${page}`);
    }
  };
  check("index.html", ["js/main.js", "js/ui/home.js", "js/ui/quiz.js", "js/ui/results.js", "js/ui/access.js", "js/ui/report.js"]);
  check("admin.html", ["js/admin.js", "js/admin/codes.js"]);
});
