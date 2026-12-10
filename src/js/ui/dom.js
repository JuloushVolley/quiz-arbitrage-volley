// Petits utilitaires d'interface.
export const $ = (id) => document.getElementById(id);

/** Échappe un texte avant de l'insérer dans du HTML. */
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const SCREENS = ["pass", "codeScreen", "waitScreen", "loading", "home", "quiz", "res"];

/** Affiche un seul écran à la fois. */
export function show(id) {
  for (const s of SCREENS) { const el = $(s); if (el) el.hidden = s !== id; }
  window.scrollTo(0, 0);
}

export function status(id, text, isError = false) {
  const el = $(id);
  el.textContent = text;
  el.style.color = isError ? "var(--red)" : "";
}

export const plural = (n, word, suffix = "s") => `${n} ${word}${n > 1 ? suffix : ""}`;
export const isEmail = (s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
