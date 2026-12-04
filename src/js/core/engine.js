// Moteur du quiz : logique pure, sans accès au DOM ni au stockage (testable avec Node).

/** Copie mélangée d'un tableau (Fisher-Yates). */
export function shuffle(list, random = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Choisit n questions en alternant les familles, pour éviter les séries du même type. */
export function spread(list, n, random = Math.random) {
  const groups = {};
  for (const q of shuffle(list, random)) (groups[q.family] ||= []).push(q);
  const families = shuffle(Object.keys(groups), random);
  const out = [];
  while (out.length < n) {
    let progressed = false;
    for (const f of families) {
      if (groups[f].length && out.length < n) { out.push(groups[f].pop()); progressed = true; }
    }
    if (!progressed) break;
  }
  return out;
}

/**
 * Tire n questions dans pool en privilégiant celles jamais vues.
 * Quand toutes ont été vues, un nouveau tour commence (cycle = true).
 * @returns {{questions: object[], cycle: boolean, seen: Set<string>}}
 */
export function draw(pool, n, seen, random = Math.random) {
  const nextSeen = new Set(seen);
  let fresh = pool.filter((q) => !nextSeen.has(q.id));
  let picked = [];
  let cycle = false;
  if (fresh.length < n) {
    picked = fresh;
    for (const q of pool) nextSeen.delete(q.id);
    cycle = true;
    const taken = new Set(picked.map((q) => q.id));
    fresh = pool.filter((q) => !taken.has(q.id));
  }
  const questions = shuffle(picked.concat(spread(fresh, n - picked.length, random)), random);
  return { questions, cycle, seen: nextSeen };
}

/** Prépare un questionnaire : ordre des réponses mélangé (sauf vrai/faux). */
export function createRun(questions, label, random = Math.random) {
  return {
    label,
    items: questions.map((q) => {
      const options = q.vf ? ["Vrai", "Faux"] : shuffle(q.options, random);
      return { q, options, good: options.indexOf(q.options[0]), pick: -1 };
    }),
  };
}

/** Résumé d'un questionnaire terminé. */
export function summarize(run) {
  const total = run.items.length;
  const correct = run.items.filter((x) => x.pick === x.good).length;
  const byTheme = {};
  for (const x of run.items) {
    const t = (byTheme[x.q.theme] ||= { correct: 0, total: 0 });
    t.total++;
    if (x.pick === x.good) t.correct++;
  }
  const missing = run.items.map((x, i) => (x.pick < 0 ? i + 1 : 0)).filter(Boolean);
  return { total, correct, percent: total ? Math.round((correct / total) * 100) : 0, byTheme, missing };
}

export function verdict(percent) {
  if (percent === 100) return "Sans faute, prêt pour le podium !";
  if (percent >= 80) return "Très bon niveau";
  if (percent >= 60) return "Bonnes bases, quelques règles à revoir";
  if (percent >= 40) return "À retravailler";
  return "Retour au règlement";
}

export const level = (percent) => (percent >= 80 ? "var(--grn)" : percent >= 50 ? "var(--org)" : "var(--red)");
