// Écran du questionnaire : une question à la fois, navigation libre, raccourcis clavier.
import { CATEGORIES } from "../core/categories.js";
import { $, esc, show, plural } from "./dom.js";
import { courtSvg } from "./court.js";

export function createQuiz({ onSeen, onFinish, onQuit, onReport }) {
  let run = null, cur = 0;

  function render() {
    const it = run.items[cur], n = run.items.length;
    const done = run.items.filter((x) => x.pick > -1).length;
    onSeen(it.q.id);
    $("qn").textContent = `Question ${cur + 1} sur ${n}`;
    $("qa").textContent = `${done} ${done > 1 ? "répondues" : "répondue"}`;
    $("bar").style.width = `${(done / n) * 100}%`;
    $("qt").textContent = CATEGORIES[it.q.theme] || "";
    $("qq").textContent = it.q.question;
    $("qd").innerHTML = courtSvg(it.q.diagram, "question");
    $("qo").innerHTML = it.options.map((o, i) =>
      `<button class="opt" role="radio" data-i="${i}" aria-checked="${it.pick === i}"><span class="k">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("");
    $("prev").disabled = cur === 0;
    $("next").textContent = cur === n - 1 ? "Terminer et corriger" : "Suivante";
    $("dots").innerHTML = run.items.map((x, i) =>
      `<button class="dot${x.pick > -1 ? " done" : ""}${i === cur ? " cur" : ""}" data-i="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`).join("");
  }

  function pick(i) {
    if (!run || i >= run.items[cur].options.length) return;
    run.items[cur].pick = i;
    $("warn").hidden = true;
    render();
  }

  function finish(force) {
    const missing = run.items.map((x, i) => (x.pick < 0 ? i + 1 : 0)).filter(Boolean);
    if (missing.length && !force) {
      const w = $("warn");
      w.hidden = false;
      w.innerHTML = `Il reste ${plural(missing.length, "question")} sans réponse (n° ${missing.slice(0, 12).join(", ")}${missing.length > 12 ? "…" : ""}). Elles seront comptées fausses.
        <div class="row" style="margin-top:10px"><button class="btn" id="force">Corriger quand même</button></div>`;
      $("force").addEventListener("click", () => finish(true));
      return;
    }
    onFinish(run);
  }

  $("qo").addEventListener("click", (e) => { const b = e.target.closest(".opt"); if (b) pick(Number(b.dataset.i)); });
  $("dots").addEventListener("click", (e) => { const b = e.target.closest(".dot"); if (b) { cur = Number(b.dataset.i); render(); } });
  $("prev").addEventListener("click", () => { if (cur > 0) { cur--; render(); } });
  $("next").addEventListener("click", () => { if (cur < run.items.length - 1) { cur++; render(); } else finish(false); });
  $("quit").addEventListener("click", () => { run = null; onQuit(); });
  $("reportBtn").addEventListener("click", () => { if (run) onReport(run.items[cur].q); });
  document.addEventListener("keydown", (e) => {
    if ($("quiz").hidden || !run || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (/^[1-4]$/.test(e.key)) pick(Number(e.key) - 1);
    else if (e.key === "ArrowRight") $("next").click();
    else if (e.key === "ArrowLeft") $("prev").click();
  });

  return {
    start(newRun, cycle) {
      run = newRun; cur = 0;
      $("warn").hidden = true;
      $("cyc").hidden = !cycle;
      $("cyc").textContent = cycle
        ? "Tu as vu toutes les questions de cette sélection : un nouveau tour commence (les questions jamais vues passent en premier)."
        : "";
      show("quiz");
      render();
    },
  };
}
