// Écran de correction : score, bilan par thème, correction détaillée.
import { CATEGORIES } from "../core/categories.js";
import { summarize, verdict, level } from "../core/engine.js";
import { $, esc, show, plural } from "./dom.js";
import { videosFor } from "../core/videos.js";
import { playersHtml, bindPlayers } from "./video.js";
import { courtSvg } from "./court.js";

export function createResults({ onRedo, onNew, onReport }) {
  let run = null, filter = "all";

  function ring(percent) {
    const C = 2 * Math.PI * 56;
    return `<circle cx="66" cy="66" r="56" fill="none" stroke="var(--line)" stroke-width="12"/>
      <circle cx="66" cy="66" r="56" fill="none" stroke="${level(percent)}" stroke-width="12" stroke-linecap="round"
        stroke-dasharray="${(C * percent) / 100} ${C}" transform="rotate(-90 66 66)"/>
      <text x="66" y="76" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="34" fill="currentColor">${percent} %</text>`;
  }

  function render() {
    const s = summarize(run);
    $("ring").innerHTML = ring(s.percent);
    $("verdict").textContent = verdict(s.percent);
    $("sub").textContent = `${plural(s.correct, "bonne")} ${s.correct > 1 ? "réponses" : "réponse"} sur ${s.total} · ${run.label}`;
    $("redo").hidden = s.correct === s.total;
    $("bars").innerHTML = Object.entries(s.byTheme).map(([k, t]) => {
      const r = (t.correct / t.total) * 100;
      return `<div class="bar"><span>${esc(CATEGORIES[k])}</span><div class="t"><i style="width:${r}%;background:${level(r)}"></i></div><b>${t.correct} / ${t.total}</b></div>`;
    }).join("");
    $("fAll").setAttribute("aria-pressed", filter === "all");
    $("fKo").setAttribute("aria-pressed", filter === "ko");
    const rows = run.items.map((x, i) => ({ x, i })).filter(({ x }) => filter === "all" || x.pick !== x.good);
    $("list").innerHTML = rows.length ? rows.map(({ x, i }) => {
      const ok = x.pick === x.good;
      const answers = ok
        ? `<div class="ans ok">Ta réponse : <b>${esc(x.options[x.pick])}</b></div>`
        : `<div class="ans ko">Ta réponse : <b>${x.pick < 0 ? "aucune" : esc(x.options[x.pick])}</b></div>
           <div class="ans ok">Bonne réponse : <b>${esc(x.options[x.good])}</b></div>`;
      return `<div class="item"><span class="mark ${ok ? "ok" : "ko"}">${ok ? "Juste" : "Faux"}</span><span class="tag">${esc(CATEGORIES[x.q.theme])}</span>
        <h3>${i + 1}. ${esc(x.q.question)}</h3>${answers}
        ${courtSvg(x.q.diagram, "answer")}
        <p class="exp">${esc(x.q.explanation)} <span class="ref">${esc(x.q.reference)}</span></p>
        ${playersHtml(videosFor(x.q))}
        <button class="linkbtn" type="button" data-report="${i}">Signaler une erreur</button></div>`;
    }).join("") : `<p class="hint">Aucune erreur, bravo !</p>`;
  }

  $("fAll").addEventListener("click", () => { filter = "all"; render(); });
  $("fKo").addEventListener("click", () => { filter = "ko"; render(); });
  $("redo").addEventListener("click", () => onRedo(run.items.filter((x) => x.pick !== x.good).map((x) => x.q)));
  $("again").addEventListener("click", onNew);
  bindPlayers($("list"));
  $("list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-report]");
    if (b) onReport(run.items[Number(b.dataset.report)].q);
  });

  return {
    show(finishedRun) { run = finishedRun; filter = "all"; render(); show("res"); },
  };
}
