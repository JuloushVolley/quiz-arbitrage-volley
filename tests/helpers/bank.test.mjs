// Charge la banque si le dossier content/ est présent (il est exclu de GitHub : la CI travaille sans).
import { existsSync } from "node:fs";

export const hasContent = existsSync(
  new URL("../../content/index.js", import.meta.url),
);

export async function loadBank() {
  if (!hasContent) return null;
  const { buildBank, CATEGORIES } = await import("../../content/index.js");
  return { bank: buildBank(), CATEGORIES };
}

/** Banque factice (300 questions, 15 familles) pour tester le moteur sans le contenu réel. */
export function fakeBank() {
  return Array.from({ length: 300 }, (_, i) => ({
    id: `f${i % 15}-${Math.floor(i / 15) + 1}`,
    family: `f${i % 15}`,
    theme: "T",
    question: `Question ${i}`,
    options: i % 4 ? ["A", "B", "C", "D"] : ["Faux", "Vrai"],
    vf: i % 4 === 0,
    explanation: "e",
    reference: "r",
  }));
}
