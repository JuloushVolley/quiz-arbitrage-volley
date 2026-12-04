// Tests de la banque de questions. Ignorés si content/ est absent (cas de la CI GitHub, où le dossier n'est pas publié).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { hasContent, loadBank } from "./helpers/bank.mjs";

const skip = hasContent ? false : "content/ absent (normal sur GitHub)";
const data = await loadBank();

test("la banque est valide", { skip }, async () => {
  const { validateBank } = await import("../content/validate.js");
  const errors = validateBank(data.bank, data.CATEGORIES);
  assert.deepEqual(errors, [], errors.slice(0, 10).join("\n"));
});

test("la banque contient au moins 1000 questions", { skip }, () => {
  assert.ok(data.bank.length >= 1000, `${data.bank.length} questions`);
});

test("les identifiants existants n'ont pas changé (ajouts en fin de liste uniquement)", { skip }, () => {
  // Échec = une question a été insérée au milieu ou modifiée : les arbitres reverraient des questions déjà vues.
  // Après une correction VOLONTAIRE d'un énoncé : node tests/fixtures/update-ids.mjs
  const snapshot = JSON.parse(readFileSync(new URL("./fixtures/question-ids.json", import.meta.url)));
  const current = new Map(data.bank.map((q) => [q.id, createHash("sha1").update(q.question + "|" + q.options[0]).digest("hex").slice(0, 10)]));
  const changed = Object.entries(snapshot).filter(([id, h]) => current.get(id) !== h).map(([id]) => id);
  assert.deepEqual(changed, [], `Questions modifiées ou déplacées : ${changed.slice(0, 15).join(", ")}`);
});

test("chaque thème a au moins 25 questions", { skip }, () => {
  for (const [k, label] of Object.entries(data.CATEGORIES)) {
    const n = data.bank.filter((q) => q.theme === k).length;
    assert.ok(n >= 25, `${label} : ${n}`);
  }
});
