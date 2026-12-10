import { test } from "node:test";
import assert from "node:assert/strict";
import { draw, createRun, summarize, spread, verdict } from "../src/js/core/engine.js";
import { loadBank, fakeBank } from "./helpers/bank.mjs";

const bank = (await loadBank())?.bank ?? fakeBank();

test("aucune question ne revient avant d'avoir parcouru toute la sélection", () => {
  let seen = new Set();
  const shown = new Set();
  const rounds = Math.floor(bank.length / 20);
  for (let r = 0; r < rounds; r++) {
    const res = draw(bank, 20, seen);
    assert.equal(res.cycle, false);
    for (const q of res.questions) {
      assert.ok(!shown.has(q.id), `répétition de ${q.id} au tour ${r}`);
      shown.add(q.id);
      res.seen.add(q.id);
    }
    seen = res.seen;
  }
  const next = draw(bank, 20, seen);
  assert.equal(next.cycle, true, "un nouveau tour doit commencer");
  const leftover = bank.filter((q) => !seen.has(q.id)).map((q) => q.id);
  for (const id of leftover) assert.ok(next.questions.some((q) => q.id === id), `${id} jamais vue doit passer en premier`);
});

test("le tirage alterne les familles de questions", () => {
  const picked = spread(bank, 20);
  const families = new Set(picked.map((q) => q.family));
  assert.ok(families.size >= Math.min(15, new Set(bank.map((q) => q.family)).size), `${families.size} familles sur 20 questions`);
});

test("createRun repère la bonne réponse et garde l'ordre Vrai/Faux", () => {
  const vf = bank.find((q) => q.vf && q.options[0] === "Faux");
  const qcm = bank.find((q) => !q.vf && q.options.length === 4);
  const run = createRun([vf, qcm], "test");
  assert.deepEqual(run.items[0].options, ["Vrai", "Faux"]);
  assert.equal(run.items[0].options[run.items[0].good], "Faux");
  assert.equal(run.items[1].options[run.items[1].good], qcm.options[0]);
});

test("summarize calcule score, thèmes et questions sans réponse", () => {
  const run = createRun(bank.slice(0, 4), "test");
  run.items[0].pick = run.items[0].good;
  run.items[1].pick = (run.items[1].good + 1) % run.items[1].options.length;
  const s = summarize(run);
  assert.equal(s.correct, 1);
  assert.equal(s.total, 4);
  assert.equal(s.percent, 25);
  assert.deepEqual(s.missing, [3, 4]);
  assert.equal(verdict(100), "Sans faute, prêt pour le podium !");
});
