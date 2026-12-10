// Génère build/seed-questions.sql pour importer (ou mettre à jour) les questions dans Supabase.
// Usage : npm run seed, puis exécuter le fichier dans Supabase (SQL Editor). Fichier exclu de git.
import { mkdirSync, writeFileSync } from "node:fs";
import { buildBank, CATEGORIES } from "../content/index.js";
import { validateBank } from "../content/validate.js";

const bank = buildBank();
const errors = validateBank(bank, CATEGORIES);
if (errors.length) { console.error("❌ Banque invalide :\n - " + errors.slice(0, 30).join("\n - ")); process.exit(1); }

const s = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const rows = bank.map((q, i) =>
  `(${s(q.id)},${i},${s(q.theme)},${s(q.family)},${s(q.question)},${s(JSON.stringify(q.options))}::jsonb,${s(q.explanation)},${s(q.reference)},${q.vf},${q.diagram ? s(JSON.stringify(q.diagram)) + "::jsonb" : "null"})`);

let sql = "-- Généré par scripts/seed.mjs — NE PAS PUBLIER\n-- Supabase : SQL Editor -> New query -> coller -> Run\nbegin;\n";
for (let i = 0; i < rows.length; i += 200) {
  sql += "insert into public.questions (id,position,theme,family,question,options,explanation,reference,is_vf,diagram) values\n" +
    rows.slice(i, i + 200).join(",\n") +
    "\non conflict (id) do update set position=excluded.position, theme=excluded.theme, family=excluded.family, question=excluded.question," +
    " options=excluded.options, explanation=excluded.explanation, reference=excluded.reference, is_vf=excluded.is_vf, diagram=excluded.diagram;\n";
}
sql += "commit;\n";
mkdirSync("build", { recursive: true });
writeFileSync("build/seed-questions.sql", sql);
console.log(`✅ ${bank.length} questions dans build/seed-questions.sql`);
