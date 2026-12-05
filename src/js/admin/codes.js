// Administration du mode « codes d'accès » : génération, envoi par mail prérempli, export CSV, blocage.
// Reçoit l'API d'administration (liée au code admin) et la fonction guarded() de admin.js.
import { $, esc, plural, isEmail, status } from "../ui/dom.js";

const TEMPLATE_KEY = "vq-mail-template";
const DEFAULT_TEMPLATE = {
  subject: "Ton code d'accès au quiz d'arbitrage volley",
  body: `Bonjour {prenom},

Voici ton accès personnel au quiz d'entraînement à l'arbitrage (règles FIVB et consignes CFA) :

Lien direct : {lien}
Code personnel : {code}

Le lien ouvre directement le quiz. Tu peux aussi aller sur {site} et saisir ton code.
Ce code est personnel : merci de ne pas le partager.

Sportivement,`,
};

let codes = [];
let getApi = () => null, guarded = (fn) => fn();
const api = () => getApi();
const fmt = (c) => `VB-${c.slice(0, 4)}-${c.slice(4)}`;
const site = () => new URL(".", location.href).href;
const linkFor = (c) => `${site()}#${fmt(c.code)}`;
const firstName = (c) => (c.full_name || "").trim().split(/\s+/)[0] || "";
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "");

function template() {
  try { return { ...DEFAULT_TEMPLATE, ...JSON.parse(localStorage.getItem(TEMPLATE_KEY) || "{}") }; }
  catch { return DEFAULT_TEMPLATE; }
}
function saveTemplate() {
  try { localStorage.setItem(TEMPLATE_KEY, JSON.stringify({ subject: $("mailSubject").value, body: $("mailBody").value })); } catch { /* indisponible */ }
}

/** Remplace {prenom} {nom} {code} {lien} {site} dans le modèle. */
function fill(text, c) {
  return text.replace(/\{(prenom|nom|code|lien|site)\}/g, (_, k) => ({
    prenom: firstName(c), nom: c.full_name || "", code: fmt(c.code), lien: linkFor(c), site: site(),
  })[k]).replace(/^Bonjour ,/m, "Bonjour,");
}
const mailto = (c) => `mailto:${encodeURIComponent(c.email || "")}?subject=${encodeURIComponent(fill($("mailSubject").value, c))}&body=${encodeURIComponent(fill($("mailBody").value, c))}`;

async function load() {
  codes = await api().codes();
  render();
}

function render() {
  const q = $("codeSearch").value.trim().toLowerCase();
  const list = codes.filter((c) => !q || (c.email || "").includes(q) || (c.full_name || "").toLowerCase().includes(q) || fmt(c.code).toLowerCase().includes(q));
  const active = codes.filter((c) => c.active).length, used = codes.filter((c) => c.use_count > 0).length, sent = codes.filter((c) => c.sent_at).length;
  $("codeCount").textContent = `${plural(codes.length, "code")} · ${plural(active, "actif")} · ${sent} envoyé${sent > 1 ? "s" : ""} · ${used} utilisé${used > 1 ? "s" : ""}`;
  $("codeRows").innerHTML = list.map((c) => `<tr data-id="${c.id}">
      <td>${esc(c.full_name)}<div class="hint" style="margin:0">${esc(c.email)}</div></td>
      <td><code style="white-space:nowrap">${esc(fmt(c.code))}</code></td>
      <td>${c.active ? '<span class="pill ok">Actif</span>' : '<span class="pill ko">Désactivé</span>'}
        <div class="hint" style="margin:0">${c.sent_at ? `Envoyé le ${esc(fmtDate(c.sent_at))}` : "Pas encore envoyé"}${c.use_count ? ` · ${c.use_count} accès, dernier le ${esc(fmtDate(c.last_used_at))}` : ""}</div></td>
      <td class="row" style="gap:6px">
        ${c.email ? `<a class="chip" data-a="send" href="${esc(mailto(c))}">Envoyer</a>` : ""}
        <button class="chip" data-a="copy">Copier le message</button>
        <button class="chip" data-a="regen">Nouveau code</button>
        <button class="chip" data-a="toggle">${c.active ? "Désactiver" : "Réactiver"}</button>
        <button class="chip" data-a="del">Supprimer</button>
      </td></tr>`).join("") || `<tr><td colspan="4" class="hint">Aucun code. Colle une liste ci-dessus puis clique sur « Générer les codes ».</td></tr>`;
}

function exportCsv() {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [["email", "nom", "prenom", "code", "lien", "actif", "envoye_le", "acces", "dernier_acces"]]
    .concat(codes.map((c) => [c.email, c.full_name, firstName(c), fmt(c.code), linkFor(c), c.active ? "oui" : "non",
      fmtDate(c.sent_at), c.use_count, fmtDate(c.last_used_at)]));
  const csv = "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `codes-quiz-arbitrage-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function initCodes(deps) {
  ({ getApi, guarded } = deps);
  const t = template();
  $("mailSubject").value = t.subject;
  $("mailBody").value = t.body;
  $("mailSubject").addEventListener("input", () => { saveTemplate(); render(); });
  $("mailBody").addEventListener("input", () => { saveTemplate(); render(); });
  $("mailReset").addEventListener("click", () => {
    $("mailSubject").value = DEFAULT_TEMPLATE.subject; $("mailBody").value = DEFAULT_TEMPLATE.body; saveTemplate(); render();
  });
  $("codeSearch").addEventListener("input", render);
  $("csvBtn").addEventListener("click", exportCsv);

  $("genBtn").addEventListener("click", async () => {
    const people = [], bad = [];
    for (const line of $("codeBulk").value.split(/\r?\n/)) {
      const t = line.trim();
      if (!t) continue;
      const [e, ...name] = t.split(/[;,\t]/);
      const email = (e || "").trim().toLowerCase();
      if (!isEmail(email)) { bad.push(t); continue; }
      people.push({ email, full_name: name.join(" ").trim() || null });
    }
    if (!people.length) return status("genMsg", bad.length ? "Aucune adresse valide (format : e-mail ; Prénom Nom)." : "Rien à générer.", true);
    $("genBtn").disabled = true;
    await guarded(async () => {
      const created = await api().generateCodes(people); // nombre de codes créés
      const skipped = people.length - created;
      status("genMsg", `${plural(created, "code")} créé${created > 1 ? "s" : ""}` +
        (skipped ? ` · ${skipped} adresse${skipped > 1 ? "s" : ""} déjà dotée${skipped > 1 ? "s" : ""} d'un code` : "") +
        (bad.length ? ` · ${plural(bad.length, "ligne")} ignorée${bad.length > 1 ? "s" : ""} (format invalide)` : ""));
      $("codeBulk").value = "";
      await load();
    }, (err) => status("genMsg", err.message, true));
    $("genBtn").disabled = false;
  });

  $("codeRows").addEventListener("click", async (e) => {
    const el = e.target.closest("[data-a]");
    if (!el) return;
    const c = codes.find((x) => x.id === Number(el.closest("tr").dataset.id));
    if (!c) return;
    const action = el.dataset.a;
    if (action === "send") { // le lien mailto s'ouvre normalement ; on note la date d'envoi
      guarded(async () => { await api().updateCode(c.id, { sent: true }); await load(); });
      return;
    }
    if (action === "copy") {
      try { await navigator.clipboard.writeText(`${fill($("mailSubject").value, c)}\n\n${fill($("mailBody").value, c)}`); el.textContent = "Copié !"; }
      catch { el.textContent = "Copie impossible"; }
      return;
    }
    if ((action === "del" || action === "regen") && el.dataset.confirm !== "1") {
      el.dataset.confirm = "1";
      el.textContent = action === "del" ? "Confirmer la suppression" : "Confirmer (l'ancien code ne marchera plus)";
      return;
    }
    el.disabled = true;
    guarded(async () => {
      if (action === "toggle") await api().updateCode(c.id, { active: !c.active });
      if (action === "regen") await api().regenerateCode(c.id);
      if (action === "del") await api().deleteCode(c.id);
      await load();
    }, (err) => { el.textContent = err.message; el.disabled = false; });
  });

  return { load: () => guarded(load) };
}
