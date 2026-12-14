// Build du site dans dist/ pour GitHub Pages : une version par espace (scripts/lib/variants.mjs).
//   dist/      -> site CRA (visuel d'origine)
//   dist/cda/  -> site CDA (même code, même banque de questions, visuel et espace d'accès propres)
// Le site ne contient AUCUNE question : elles sont servies par Supabase selon le mode d'accès de chaque espace.
import { rmSync, mkdirSync, cpSync, writeFileSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { loadEnv, resolveConfig } from "./lib/env.mjs";
import { VARIANTS } from "./lib/variants.mjs";

const env = loadEnv();
const OUT = env.OUT_DIR || "dist";

let cfg;
try { cfg = resolveConfig(env); } catch (e) { console.error(`❌ ${e.message}`); process.exit(1); }

let version = env.GITHUB_SHA || "";
if (!version) { try { version = execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { version = "local"; } }
version = version.slice(0, 7);

const ORIGINAL_FONTS = /https:\/\/fonts\.googleapis\.com\/css2\?family=Barlow[^"]*/g;
const HEADER = /<!-- variant:header -->[\s\S]*?<!-- \/variant:header -->/;

function buildVariant(v) {
  const dir = join(OUT, v.dir);
  mkdirSync(dir, { recursive: true });
  cpSync("src", dir, { recursive: true });
  writeFileSync(join(dir, "js/config.js"),
    `// Généré par scripts/build.mjs — ne pas modifier\nexport default Object.freeze(${JSON.stringify(
      { ...cfg, version, space: v.space, org: v.org, orgLong: v.orgLong }, null, 2)});\n`);

  const themeDir = v.theme ? join("variants", v.theme) : null;
  if (themeDir) cpSync(join(themeDir, "theme.css"), join(dir, "css/theme.css"));
  const header = themeDir && existsSync(join(themeDir, "header.html")) ? readFileSync(join(themeDir, "header.html"), "utf8").trim() : null;

  for (const page of readdirSync(dir).filter((f) => f.endsWith(".html"))) {
    let html = readFileSync(join(dir, page), "utf8")
      .replaceAll("{{TITLE}}", v.title)
      .replaceAll("{{ORG_LONG}}", v.orgLong)
      .replaceAll("{{ORG}}", v.org)
      .replace("<html lang=\"fr\">", `<html lang="fr" data-space="${v.space}">`);
    if (v.fonts) html = html.replace(ORIGINAL_FONTS, v.fonts);
    if (themeDir) html = html.replace(/(<link rel="stylesheet" href="css\/style\.css" \/>)/, '$1\n    <link rel="stylesheet" href="css/theme.css" />');
    if (header) html = html.replace(HEADER, header);
    if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error(`${v.space}/${page} : jeton non remplacé`);
    writeFileSync(join(dir, page), html);
  }
  console.log(`   ${v.org.padEnd(4)} → ${dir}/`);
}

rmSync(OUT, { recursive: true, force: true });
try { for (const v of VARIANTS) buildVariant(v); } catch (e) { console.error(`❌ ${e.message}`); process.exit(1); }
writeFileSync(join(OUT, ".nojekyll"), ""); // GitHub Pages : servir les fichiers tels quels

console.log(`✅ Build ${version} dans ${OUT}/ (Supabase : ${cfg.supabaseUrl})`);
