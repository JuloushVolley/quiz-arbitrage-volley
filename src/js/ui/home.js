// Écran d'accueil : choix des thèmes, du nombre de questions, historique.
import { CATEGORIES } from "../core/categories.js";
import { prefs, history } from "../core/storage.js";
import { $, esc, plural } from "./dom.js";

const COUNTS = [10, 20, 40, 100];
const ALL = Object.keys(CATEGORIES);

export function createHome({ getBank, getSeen, onStart, onResetSeen }) {
  let selected = new Set(prefs.themes(ALL).filter((k) => CATEGORIES[k]));
  let count = prefs.count(20);

  const pool = () => getBank().filter((q) => selected.has(q.theme));
  const label = () =>
    selected.size === ALL.length
      ? "Tous thèmes"
      : [...selected].map((k) => CATEGORIES[k]).join(", ");

  function render() {
    const bank = getBank(),
      seen = getSeen(),
      p = pool();
    $("cats").innerHTML =
      `<button class="chip" data-c="*" aria-pressed="${selected.size === ALL.length}">Tous</button>` +
      Object.entries(CATEGORIES)
        .map(
          ([k, v]) =>
            `<button class="chip" data-c="${k}" aria-pressed="${selected.has(k)}">${esc(v)}<small>${bank.filter((q) => q.theme === k).length}</small></button>`,
        )
        .join("");
    $("nums").innerHTML = COUNTS.map(
      (n) =>
        `<button class="chip" data-n="${n}" aria-pressed="${count === n}">${n} questions</button>`,
    ).join("");
    const fresh = p.filter((q) => !seen.has(q.id)).length;
    $("avail").textContent = p.length
      ? `${Math.min(count, p.length)} questions tirées parmi ${p.length}`
      : "Choisis au moins un thème";
    $("seenTxt").textContent = p.length
      ? `${plural(fresh, "question")} jamais ${fresh > 1 ? "vues" : "vue"} dans cette sélection (${bank.length} au total). Les questions déjà vues ne reviennent qu'une fois toute la sélection parcourue.`
      : "";
    $("go").disabled = !p.length;
    const h = history.list();
    $("histCard").hidden = !h.length;
    $("hist").innerHTML = h
      .slice(0, 6)
      .map(
        (r) =>
          `<li><span>${esc(r.d)} · ${esc(r.t)}</span><b>${esc(r.s)} / ${esc(r.n)} (${Math.round((r.s / r.n) * 100)} %)</b></li>`,
      )
      .join("");
  }

  $("cats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-c]");
    if (!b) return;
    const c = b.dataset.c;
    if (c === "*") selected = new Set(selected.size === ALL.length ? [] : ALL);
    else selected.has(c) ? selected.delete(c) : selected.add(c);
    prefs.setThemes([...selected]);
    render();
  });
  $("nums").addEventListener("click", (e) => {
    const b = e.target.closest("[data-n]");
    if (!b) return;
    count = Number(b.dataset.n);
    prefs.setCount(count);
    render();
  });
  $("go").addEventListener("click", () => {
    const p = pool();
    onStart(p, Math.min(count, p.length), label());
  });
  $("reset").addEventListener("click", () => {
    onResetSeen();
    $("reset").textContent = "Questions vues remises à zéro";
    render();
  });
  $("clearHist").addEventListener("click", () => {
    const b = $("clearHist");
    if (b.dataset.confirm !== "1") {
      b.dataset.confirm = "1";
      b.textContent = "Confirmer l'effacement";
      return;
    }
    history.clear();
    b.dataset.confirm = "";
    b.textContent = "Effacer l'historique";
    render();
  });

  return { render };
}
