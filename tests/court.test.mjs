import test from "node:test";
import assert from "node:assert/strict";
import { courtSvg } from "../src/js/ui/court.js";
import { buildBank } from "../content/index.js";

test("chaque schéma de la banque se dessine, sans révéler la réponse pendant la question", () => {
  const withDiagram = buildBank().filter((q) => q.diagram);
  assert.ok(withDiagram.length > 150);
  for (const q of withDiagram) {
    const answer = courtSvg(q.diagram, "answer");
    assert.match(answer, /^<figure class="court-fig"><svg/, q.id);
    assert.ok(!/NaN|undefined/.test(answer), q.id);
    const question = courtSvg(q.diagram, "question");
    if (q.diagram.type === "positions") assert.equal(question, "", q.id);
    else assert.ok(!/NaN|undefined/.test(question), q.id);
  }
  assert.equal(courtSvg(null), "");
  assert.equal(courtSvg({ type: "inconnu" }), "");
});

test("rotation : la réponse n'apparaît qu'à la correction", () => {
  const d = { type: "rotation", players: [7, 4, 12, 9, 1, 15], k: 2, target: 1 };
  // après 2 rotations, le poste 1 est occupé par le joueur parti du poste 3 (n°12)
  assert.match(courtSvg(d, "answer"), /fill="var\(--red\)"[^]*?>12</);
  assert.match(courtSvg(d, "question"), />7</);
});
