// Tests des schémas du terrain. Le test sur la banque est ignoré si content/ est absent (cas de la CI GitHub).
import test from "node:test";
import assert from "node:assert/strict";
import { courtSvg } from "../src/js/ui/court.js";
import { existsSync } from "node:fs";

// Autonome : ne dépend d'aucun autre fichier de tests (content/ est absent sur GitHub)
const hasContent = existsSync(new URL("../content/index.js", import.meta.url));
const skip = hasContent ? false : "content/ absent (normal sur GitHub)";
const data = hasContent
  ? { bank: (await import("../content/index.js")).buildBank() }
  : null;

test(
  "chaque schéma de la banque se dessine, sans révéler la réponse pendant la question",
  { skip },
  () => {
    const withDiagram = data.bank.filter((q) => q.diagram);
    assert.ok(withDiagram.length > 150);
    for (const q of withDiagram) {
      const answer = courtSvg(q.diagram, "answer");
      assert.match(answer, /^<figure class="court-fig"><svg/, q.id);
      assert.ok(!/NaN|undefined/.test(answer), q.id);
      const question = courtSvg(q.diagram, "question");
      if (q.diagram.type === "positions") assert.equal(question, "", q.id);
      else assert.ok(!/NaN|undefined/.test(question), q.id);
    }
  },
);

// Exemples fixes : toujours exécutés, même sans content/
const SAMPLES = [
  { type: "positions", highlight: [4] },
  { type: "rotation", players: [7, 4, 12, 9, 1, 15], k: 2, target: 1 },
  { type: "move", number: 9, from: 2, to: 1 },
  { type: "libero", poste: 5, libero: 10, regular: 6, arrowTo: 4 },
  {
    type: "feet",
    team: "reception",
    time: "hit",
    focus: {
      2: [
        [7.2, 2.9],
        [7.65, 3.3],
      ],
      1: [
        [6.4, 2.35],
        [6.8, 2.6],
      ],
    },
    line: { axis: "y", value: 2.9, label: "pied avant P2" },
  },
  {
    type: "feet",
    team: "reception",
    time: "after",
    focus: {
      3: [
        [4.3, 1.8],
        [4.7, 2.1],
      ],
      6: [
        [4.3, 6],
        [4.7, 6.3],
      ],
    },
    arrow: { poste: 6, to: [5.4, 1] },
  },
];

test("chaque type de schéma se dessine sans erreur", () => {
  for (const d of SAMPLES) {
    const answer = courtSvg(d, "answer");
    assert.match(answer, /^<figure class="court-fig"><svg/, d.type);
    assert.ok(!/NaN|undefined/.test(answer), d.type);
  }
  assert.equal(courtSvg(SAMPLES[0], "question"), ""); // la numérotation donnerait la réponse
  assert.equal(courtSvg(null), "");
  assert.equal(courtSvg({ type: "inconnu" }), "");
});

test("rotation : la réponse n'apparaît qu'à la correction", () => {
  const d = SAMPLES[1];
  // après 2 rotations, le poste 1 est occupé par le joueur parti du poste 3 (n°12)
  assert.match(courtSvg(d, "answer"), /fill="var\(--red\)"[^]*?>12</);
  assert.match(courtSvg(d, "question"), />7</);
});
