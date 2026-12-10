// Régénère l'empreinte des questions après une correction VOLONTAIRE d'énoncé ou de bonne réponse.
// Usage : node tests/fixtures/update-ids.mjs
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { buildBank } from "../../content/index.js";

const snap = Object.fromEntries(buildBank().map((q) => [q.id, createHash("sha1").update(q.question + "|" + q.options[0]).digest("hex").slice(0, 10)]));
writeFileSync(new URL("./question-ids.json", import.meta.url), JSON.stringify(snap, null, 0).replace(/,"/g, ',\n"'));
console.log(`✅ ${Object.keys(snap).length} empreintes enregistrées`);
