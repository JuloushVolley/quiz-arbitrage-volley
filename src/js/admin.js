// Page d'administration. Connexion par code administrateur ; chaque action est revérifiée par Supabase.
import { createAdminApi, AdminError } from "./services/admin-api.js";
import { $, esc, plural, status } from "./ui/dom.js";
import { REASONS } from "./ui/report.js";
import { initCodes } from "./admin/codes.js";
import { storageKey } from "./core/storage.js";

const MODES = { public: "Public", password: "Mot de passe", codes: "Codes d'accès personnels" };
const STORE_KEY = storageKey("admin");
let api = null, me = null;

const screen = (id) => { for (const s of ["adminLogin", "loading", "panel"]) $(s).hidden = s !== id; };
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "—");

// ---------------------------------------------------------------- session (code admin dans le navigateur)
const session = {
  load() { try { return sessionStorage.getItem(STORE_KEY) || localStorage.getItem(STORE_KEY); } catch { return null; } },
  save(code, remember) {
    try { (remember ? localStorage : sessionStorage).setItem(STORE_KEY, code); } catch { /* indisponible */ }
  },
  clear() { try { sessionStorage.removeItem(STORE_KEY); localStorage.removeItem(STORE_KEY); } catch { /* indisponible */ } },
};

function logout(message = "") {
  session.clear();
  api = null; me = null;
  $("who").textContent = "";
  $("logout").hidden = true;
  $("adminCode").value = "";
  status("loginMsg", message, Boolean(message));
  screen("adminLogin");
}

/** Exécute une action ; si le code admin n'est plus valide, renvoie à l'écran de connexion. */
async function guarded(fn, onError) {
  try { return await fn(); }
  catch (err) {
    if (err instanceof AdminError && (err.reason === "auth" || err.reason === "throttled")) logout(err.message);
    else if (onError) onError(err);
    else console.error(err);
  }
}

/** Bouton à double clic pour les actions destructrices. */
function confirmFirst(button, text = "Confirmer la suppression") {
  if (button.dataset.confirm === "1") return true;
  button.dataset.confirm = "1";
  button.textContent = text;
  return false;
}

// ---------------------------------------------------------------- mode d'accès
function showMode(mode) {
  for (const b of $("modes").querySelectorAll("[data-m]")) {
    const on = b.dataset.m === mode;
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-checked", on);
  }
  status("modeMsg", `Mode actuel : ${MODES[mode] || mode}.`);
}
$("modes").addEventListener("click", (e) => {
  const b = e.target.closest("[data-m]");
  if (b) guarded(async () => showMode(await api.setMode(b.dataset.m)), (err) => status("modeMsg", err.message, true));
});

// ---------------------------------------------------------------- signalements
let reportStatus = "open";
async function renderReports() {
  for (const b of $("repFilter").querySelectorAll("[data-s]")) b.setAttribute("aria-pressed", b.dataset.s === reportStatus);
  const reports = await api.reports(reportStatus);
  const groups = new Map();
  for (const r of reports) (groups.get(r.question_id) || groups.set(r.question_id, []).get(r.question_id)).push(r);
  if (reportStatus === "open") $("repTitle").textContent = `Signalements (${reports.length} à traiter)`;
  $("reports").innerHTML = [...groups].map(([qid, list]) => {
    const q = list[0];
    const items = list.map((r) => `<li><b>${esc(REASONS[r.reason] || r.reason)}</b>${r.comment ? ` : « ${esc(r.comment)} »` : ""}
        <span class="hint">· ${esc(fmtDate(r.created_at))}</span>
        <button class="chip" data-a="del" data-id="${r.id}">Supprimer</button></li>`).join("");
    return `<div class="report">
      <span class="tag">${esc(qid)}</span> <span class="hint">${plural(list.length, "signalement")}</span>
      <p class="rq">${q.question ? esc(q.question) : "Question supprimée"}</p>
      ${q.question ? `<p class="hint" style="margin:0">Bonne réponse actuelle : <b>${esc(q.answer)}</b> · ${esc(q.reference)}</p>` : ""}
      <ul>${items}</ul>
      <button class="chip" data-a="status" data-q="${esc(qid)}">${reportStatus === "open" ? "Marquer comme traité" : "Rouvrir"}</button>
    </div>`;
  }).join("") || `<p class="hint">${reportStatus === "open" ? "Aucun signalement à traiter." : "Aucun signalement traité."}</p>`;
}
$("repFilter").addEventListener("click", (e) => {
  const b = e.target.closest("[data-s]");
  if (b) { reportStatus = b.dataset.s; guarded(renderReports); }
});
$("reports").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b) return;
  if (b.dataset.a === "del" && !confirmFirst(b, "Confirmer")) return;
  b.disabled = true;
  guarded(async () => {
    if (b.dataset.a === "del") await api.deleteReport(Number(b.dataset.id));
    if (b.dataset.a === "status") await api.setReportStatus(b.dataset.q, reportStatus === "open" ? "done" : "open");
    await renderReports();
  }, (err) => { b.textContent = err.message; b.disabled = false; });
});

// ---------------------------------------------------------------- mots de passe partagés
async function renderPasswords() {
  const list = await api.passwords();
  $("passRows").innerHTML = list.map((p) => `<tr>
      <td>${esc(p.label)}</td><td>${esc(fmtDate(p.created_at))}</td>
      <td>${p.active ? '<span class="pill ok">Actif</span>' : '<span class="pill ko">Désactivé</span>'}</td>
      <td class="row" style="gap:6px">
        <button class="chip" data-a="toggle" data-id="${p.id}" data-active="${p.active}">${p.active ? "Désactiver" : "Réactiver"}</button>
        <button class="chip" data-a="del" data-id="${p.id}">Supprimer</button>
      </td></tr>`).join("") || `<tr><td colspan="4" class="hint">Aucun mot de passe.</td></tr>`;
}
$("passForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("passBtn").disabled = true;
  guarded(async () => {
    await api.addPassword($("passLabel").value.trim(), $("passValue").value);
    status("passMsg", "Mot de passe ajouté. Note-le maintenant : il ne pourra plus être affiché.");
    $("passLabel").value = ""; $("passValue").value = "";
    await renderPasswords();
  }, (err) => status("passMsg", err.message, true)).finally(() => { $("passBtn").disabled = false; });
});
$("passRows").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b) return;
  if (b.dataset.a === "del" && !confirmFirst(b)) return;
  b.disabled = true;
  guarded(async () => {
    const id = Number(b.dataset.id);
    if (b.dataset.a === "toggle") await api.setPasswordActive(id, b.dataset.active !== "true");
    if (b.dataset.a === "del") await api.deletePassword(id);
    await renderPasswords();
  }, (err) => { b.textContent = err.message; b.disabled = false; });
});

// ---------------------------------------------------------------- codes administrateur
async function renderAdmins() {
  const list = await api.admins();
  $("adminRows").innerHTML = list.map((a) => `<tr>
      <td>${esc(a.label)}${a.id === me.id ? ' <span class="pill ok">Toi</span>' : ""}</td>
      <td>${esc(fmtDate(a.last_used_at))}</td>
      <td>${a.active ? '<span class="pill ok">Actif</span>' : '<span class="pill ko">Désactivé</span>'}</td>
      <td class="row" style="gap:6px">${a.id === me.id ? '<span class="hint">—</span>' : `
        <button class="chip" data-a="toggle" data-id="${a.id}" data-active="${a.active}">${a.active ? "Désactiver" : "Réactiver"}</button>
        <button class="chip" data-a="del" data-id="${a.id}">Supprimer</button>`}
      </td></tr>`).join("");
}
$("adminAddForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("adminAddBtn").disabled = true;
  guarded(async () => {
    const label = $("adminLabel").value.trim();
    const code = await api.addAdmin(label);
    $("adminAddMsg").innerHTML = `Code créé pour <b>${esc(label)}</b> : <code style="font-size:16px;white-space:nowrap">${esc(code)}</code>
      — note-le et transmets-le maintenant, il ne sera plus affiché.`;
    $("adminAddMsg").style.color = "";
    $("adminLabel").value = "";
    await renderAdmins();
  }, (err) => status("adminAddMsg", err.message, true)).finally(() => { $("adminAddBtn").disabled = false; });
});
$("adminRows").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b) return;
  if (b.dataset.a === "del" && !confirmFirst(b)) return;
  b.disabled = true;
  guarded(async () => {
    const id = Number(b.dataset.id);
    if (b.dataset.a === "toggle") await api.setAdminActive(id, b.dataset.active !== "true");
    if (b.dataset.a === "del") await api.deleteAdmin(id);
    await renderAdmins();
  }, (err) => { b.textContent = err.message; b.disabled = false; });
});

// ---------------------------------------------------------------- connexion
const codesPanel = initCodes({ getApi: () => api, guarded });

async function enter(code, remember) {
  const candidate = createAdminApi(code);
  me = await candidate.login(); // lève AdminError si le code est faux
  api = candidate;
  session.save(code, remember);
  $("who").textContent = `Connecté : ${me.label}`;
  $("logout").hidden = false;
  screen("panel");
  showMode(me.mode); // mode de l'espace du code admin (CRA ou CDA)
  await Promise.all([renderReports(), codesPanel.load(), renderPasswords(), renderAdmins()]);
}

$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const code = $("adminCode").value.trim();
  if (!code) return;
  $("loginBtn").disabled = true;
  status("loginMsg", "Vérification…");
  try { await enter(code, $("adminRemember").checked); status("loginMsg", ""); }
  catch (err) { status("loginMsg", err instanceof AdminError ? err.message : `Connexion impossible : ${err.message}`, true); screen("adminLogin"); }
  finally { $("loginBtn").disabled = false; }
});
$("logout").addEventListener("click", () => logout());

(async () => {
  const saved = session.load();
  if (!saved) return screen("adminLogin");
  try { await enter(saved, Boolean(localStorage.getItem(STORE_KEY))); }
  catch (err) { logout(err instanceof AdminError ? err.message : ""); }
})();
