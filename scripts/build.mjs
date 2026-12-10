// Build du site dans dist/ pour GitHub Pages.
// Le site ne contient AUCUNE question : elles sont servies par Supabase selon le mode d'accès choisi dans l'administration.
import { rmSync, mkdirSync, cpSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { loadEnv, resolveConfig } from "./lib/env.mjs";

const env = loadEnv();
const OUT = env.OUT_DIR || "dist";

let cfg;
try { cfg = resolveConfig(env); } catch (e) { console.error(`❌ ${e.message}`); process.exit(1); }

let version = env.GITHUB_SHA || "";
if (!version) { try { version = execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { version = "local"; } }
version = version.slice(0, 7);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync("src", OUT, { recursive: true });
writeFileSync(join(OUT, "js/config.js"),
  `// Généré par scripts/build.mjs — ne pas modifier\nexport default Object.freeze(${JSON.stringify({ ...cfg, version }, null, 2)});\n`);
writeFileSync(join(OUT, ".nojekyll"), ""); // GitHub Pages : servir les fichiers tels quels

console.log(`✅ Build ${version} dans ${OUT}/ (Supabase : ${cfg.supabaseUrl})`);
