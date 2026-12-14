// Administration du mode « sur inscription » : demandes à valider, arbitres ayant accès,
// ajout manuel avec envoi du lien par mail prérempli, export CSV, blocage.
// Reçoit l'API d'administration (liée au code admin) et la fonction guarded() de admin.js.
import { $, esc, plural, isEmail, status } from "../ui/dom.js";
import { storageKey } from "../core/storage.js";

const TEMPLATE_KEY = storageKey("mail-template");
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

const fmtDateTime = (d) => (d ? new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");

function renderRequests() {
  const reqs = codes.filter((c) => c.status && c.status !== "approved");
  const pending = reqs.filter((c) => c.status === "pending").length;
  $("reqBadge").hidden = !pending;
  $("reqBadge").textContent = `${pending} en attente`;
  $("reqRows").innerHTML = reqs.map((c) => `<tr data-id="${c.id}">
      <td>${esc(c.full_name)}<div class="hint" style="margin:0">${esc(c.email)}</div></td>
      <td class="hint">${esc(fmtDateTime(c.requested_at || c.created_at))}</td>
      <td>${c.status === "pending" ? '<span class="pill ko">En attente</span>' : '<span class="pill">Refusée</span>'}</td>
      <td class="row" style="gap:6px">
        <button class="chip" data-a="approve" style="border-color:var(--grn)">Valider</button>
        ${c.status === "pending" ? '<button class="chip" data-a="reject">Refuser</button>' : ""}
        <button class="chip" data-a="del">Supprimer</button>
      </td></tr>`).join("") || `<tr><td colspan="4" class="hint">Aucune demande en attente.</td></tr>`;
}

function render() {
  renderRequests();
  const q = $("codeSearch").value.trim().toLowerCase();
  const accepted = codes.filter((c) => !c.status || c.status === "approved");
  const list = accepted.filter((c) => !q || (c.email || "").includes(q) || (c.full_name || "").toLowerCase().includes(q) || fmt(c.code).toLowerCase().includes(q));
  const active = accepted.filter((c) => c.active).length, used = accepted.filter((c) => c.use_count > 0).length;
  $("codeCount").textContent = `${plural(accepted.length, "arbitre")} · ${plural(active, "actif")} · ${used} déjà connecté${used > 1 ? "s" : ""}`;
  $("codeRows").innerHTML = list.map((c) => `<tr data-id="${c.id}">
      <td>${esc(c.full_name)}<div class="hint" style="margin:0">${esc(c.email)}</div></td>
      <td><code style="white-space:nowrap">${esc(fmt(c.code))}</code></td>
      <td>${c.active ? '<span class="pill ok">Actif</span>' : '<span class="pill ko">Désactivé</span>'}
        <div class="hint" style="margin:0">${c.requested_at ? `Inscrit le ${esc(fmtDate(c.requested_at))}` : c.sent_at ? `Lien envoyé le ${esc(fmtDate(c.sent_at))}` : "Ajouté manuellement"}${c.use_count ? ` · ${c.use_count} accès, dernier le ${esc(fmtDate(c.last_used_at))}` : ""}</div>
        <div class="hint" style="margin:0">Appareils : ${c.devices ?? 0}/2${c.refused_devices ? ` · <b style="color:var(--red)">⚠ ${c.refused_devices} tentative${c.refused_devices > 1 ? "s refusées" : " refusée"} (3e appareil), dernière le ${esc(fmtDate(c.last_refused_at))}</b>` : ""}</div></td>
      <td class="row" style="gap:6px">
        ${c.email && !c.requested_at ? `<a class="chip" data-a="send" href="${esc(mailto(c))}">Envoyer</a>` : ""}
        ${c.requested_at ? '<button class="chip" data-a="link">Copier son lien</button>' : '<button class="chip" data-a="copy">Copier le message</button>'}
        ${c.devices || c.refused_devices ? '<button class="chip" data-a="reset">Réinitialiser les appareils</button>' : ""}
        <button class="chip" data-a="regen">Nouvelle clé</button>
        <button class="chip" data-a="toggle">${c.active ? "Désactiver" : "Réactiver"}</button>
        <button class="chip" data-a="del">Supprimer</button>
      </td></tr>`).join("") || `<tr><td colspan="4" class="hint">Personne n'a encore accès : valide une demande ci-dessus.</td></tr>`;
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
      status("genMsg", `${plural(created, "arbitre")} ajouté${created > 1 ? "s" : ""}` +
        (skipped ? ` · ${skipped} adresse${skipped > 1 ? "s" : ""} déjà dotée${skipped > 1 ? "s" : ""} d'un accès` : "") +
        (bad.length ? ` · ${plural(bad.length, "ligne")} ignorée${bad.length > 1 ? "s" : ""} (format invalide)` : ""));
      $("codeBulk").value = "";
      await load();
    }, (err) => status("genMsg", err.message, true));
    $("genBtn").disabled = false;
  });

  const onRowClick = async (e) => {
    const el = e.target.closest("[data-a]");
    if (!el) return;
    const c = codes.find((x) => x.id === Number(el.closest("tr").dataset.id));
    if (!c) return;
    const action = el.dataset.a;
    if (action === "send") { // le lien mailto s'ouvre normalement ; on note la date d'envoi
      guarded(async () => { await api().updateCode(c.id, { sent: true }); await load(); });
      return;
    }
    if (action === "link") {
      try { await navigator.clipboard.writeText(linkFor(c)); el.textContent = "Lien copié !"; }
      catch { el.textContent = "Copie impossible"; }
      return;
    }
    if (action === "copy") {
      try { await navigator.clipboard.writeText(`${fill($("mailSubject").value, c)}\n\n${fill($("mailBody").value, c)}`); el.textContent = "Copié !"; }
      catch { el.textContent = "Copie impossible"; }
      return;
    }
    if ((action === "del" || action === "regen" || action === "reset") && el.dataset.confirm !== "1") {
      el.dataset.confirm = "1";
      el.textContent = { del: "Confirmer la suppression", regen: "Confirmer (l'ancien lien ne marchera plus)", reset: "Confirmer (les 2 prochains appareils seront acceptés)" }[action];
      return;
    }
    el.disabled = true;
    guarded(async () => {
      if (action === "approve") await api().updateCode(c.id, { status: "approved" });
      if (action === "reject") await api().updateCode(c.id, { status: "rejected" });
      if (action === "toggle") await api().updateCode(c.id, { active: !c.active });
      if (action === "regen") await api().regenerateCode(c.id);
      if (action === "reset") await api().resetDevices(c.id);
      if (action === "del") await api().deleteCode(c.id);
      await load();
    }, (err) => { el.textContent = err.message; el.disabled = false; });
  };
  $("codeRows").addEventListener("click", onRowClick);
  $("reqRows").addEventListener("click", onRowClick);
  $("reqRefresh").addEventListener("click", () => guarded(load));
  // nouvelles demandes : actualisation automatique chaque minute (si l'onglet est visible et la session ouverte)
  setInterval(() => { if (!document.hidden && getApi() && !$("panel").hidden) guarded(load); }, 60000);

  return { load: () => guarded(load) };
}
