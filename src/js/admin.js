// Page d'administration : mode d'accès, mots de passe, arbitres autorisés.
// Les droits sont vérifiés par Supabase (is_admin) : cette page ne fait qu'afficher et envoyer des demandes.
import * as api from "./services/supabase.js";
import { $, esc, plural, isEmail, status } from "./ui/dom.js";

const MODES = { public: "Public", password: "Mot de passe", accounts: "Comptes" };
let people = [], me = "";

const screen = (id) => { for (const s of ["adminLogin", "noAccess", "loading", "panel"]) $(s).hidden = s !== id; };
const fmtDate = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** Bouton à double clic pour les actions destructrices. */
function confirmFirst(button, text = "Confirmer la suppression") {
  if (button.dataset.confirm === "1") return true;
  button.dataset.confirm = "1";
  button.textContent = text;
  return false;
}

// ---------------------------------------------------------------- mode d'accès
async function renderMode() {
  const mode = await api.getAccessMode();
  for (const b of $("modes").querySelectorAll("[data-m]")) {
    const on = b.dataset.m === mode;
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-checked", on);
  }
  status("modeMsg", `Mode actuel : ${MODES[mode]}.`);
}
$("modes").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-m]");
  if (!b) return;
  try { await api.setAccessMode(b.dataset.m); await renderMode(); }
  catch (err) { status("modeMsg", `Erreur : ${err.message}`, true); }
});

// ---------------------------------------------------------------- mots de passe
async function renderPasswords() {
  const list = await api.listPasswords();
  $("passRows").innerHTML = list.map((p) => `<tr>
      <td>${esc(p.label)}</td><td>${esc(fmtDate(p.created_at))}</td>
      <td>${p.active ? '<span class="pill ok">Actif</span>' : '<span class="pill ko">Désactivé</span>'}</td>
      <td class="row" style="gap:6px">
        <button class="chip" data-a="toggle" data-id="${p.id}" data-active="${p.active}">${p.active ? "Désactiver" : "Réactiver"}</button>
        <button class="chip" data-a="del" data-id="${p.id}">Supprimer</button>
      </td></tr>`).join("") || `<tr><td colspan="4" class="hint">Aucun mot de passe.</td></tr>`;
}
$("passForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("passBtn").disabled = true;
  try {
    await api.addPassword($("passLabel").value.trim(), $("passValue").value);
    status("passMsg", "Mot de passe ajouté. Note-le maintenant : il ne pourra plus être affiché.");
    $("passLabel").value = ""; $("passValue").value = "";
    await renderPasswords();
  } catch (err) { status("passMsg", `Erreur : ${err.message}`, true); }
  finally { $("passBtn").disabled = false; }
});
$("passRows").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b) return;
  const id = Number(b.dataset.id);
  if (b.dataset.a === "del" && !confirmFirst(b)) return;
  b.disabled = true;
  try {
    if (b.dataset.a === "toggle") await api.updatePassword(id, { active: b.dataset.active !== "true" });
    if (b.dataset.a === "del") await api.removePassword(id);
    await renderPasswords();
  } catch (err) { b.textContent = `Erreur : ${err.message}`; b.disabled = false; }
});

// ---------------------------------------------------------------- arbitres
async function loadPeople() { people = await api.listAllowed(); renderPeople(); }

function renderPeople() {
  const q = $("search").value.trim().toLowerCase();
  const list = people.filter((r) => !q || r.email.includes(q) || (r.full_name || "").toLowerCase().includes(q));
  const active = people.filter((r) => !r.blocked).length;
  $("count").textContent = `${plural(people.length, "personne")} (${plural(active, "active")})`;
  $("rows").innerHTML = list.map((r) => `<tr>
      <td>${esc(r.email)}</td><td>${esc(r.full_name)}</td>
      <td>${r.blocked ? '<span class="pill ko">Bloqué</span>' : '<span class="pill ok">Actif</span>'}${r.is_admin ? ' <span class="pill ok">Admin</span>' : ""}</td>
      <td class="row" style="gap:6px">
        <button class="chip" data-a="block" data-e="${esc(r.email)}">${r.blocked ? "Débloquer" : "Bloquer"}</button>
        <button class="chip" data-a="admin" data-e="${esc(r.email)}">${r.is_admin ? "Retirer admin" : "Rendre admin"}</button>
        <button class="chip" data-a="del" data-e="${esc(r.email)}">Supprimer</button>
      </td></tr>`).join("") || `<tr><td colspan="4" class="hint">Personne.</td></tr>`;
}
$("search").addEventListener("input", renderPeople);

$("rows").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b) return;
  const { a: action, e: email } = b.dataset;
  const r = people.find((x) => x.email === email);
  if (!r) return;
  const selfLockout = email === me && (action === "del" || (action === "admin" && r.is_admin) || (action === "block" && !r.blocked));
  if (selfLockout) { b.textContent = "Impossible sur ton propre compte"; return; }
  if (action === "del" && !confirmFirst(b)) return;
  b.disabled = true;
  try {
    if (action === "block") await api.updateAllowed(email, { blocked: !r.blocked });
    if (action === "admin") await api.updateAllowed(email, { is_admin: !r.is_admin });
    if (action === "del") await api.removeAllowed(email);
    await loadPeople();
  } catch (err) { b.textContent = `Erreur : ${err.message}`; b.disabled = false; }
});

$("addBtn").addEventListener("click", async () => {
  const items = [], bad = [];
  for (const line of $("bulk").value.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    const [e, ...name] = t.split(/[;,\t]/);
    const email = (e || "").trim().toLowerCase();
    if (!isEmail(email)) { bad.push(t); continue; }
    items.push({ email, full_name: name.join(" ").trim() || null });
  }
  if (!items.length) { $("addMsg").textContent = bad.length ? "Aucune adresse valide." : "Rien à ajouter."; return; }
  $("addBtn").disabled = true;
  try {
    await api.addAllowed(items);
    $("addMsg").textContent = `${plural(items.length, "adresse")} traitée${items.length > 1 ? "s" : ""}` +
      (bad.length ? ` · ${plural(bad.length, "ligne")} ignorée${bad.length > 1 ? "s" : ""} (format invalide)` : "");
    $("bulk").value = "";
    await loadPeople();
  } catch (err) { $("addMsg").textContent = `Erreur : ${err.message}`; }
  finally { $("addBtn").disabled = false; }
});

// ---------------------------------------------------------------- connexion
$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = $("email").value.trim().toLowerCase();
  if (!isEmail(email)) return status("loginMsg", "Adresse e-mail invalide.", true);
  $("sendBtn").disabled = true;
  try {
    await api.sendMagicLink(email, location.origin + location.pathname);
    status("loginMsg", "C'est envoyé ! Ouvre le lien reçu par e-mail sur cet appareil.");
  } catch (err) { status("loginMsg", `Envoi impossible : ${err.message}`, true); }
  finally { $("sendBtn").disabled = false; }
});
$("logout").addEventListener("click", async () => { await api.signOut(); location.reload(); });

async function enter(session) {
  me = session.user.email.toLowerCase();
  $("who").textContent = `Connecté : ${me}`;
  $("logout").hidden = false;
  if (!(await api.isAdmin())) return screen("noAccess");
  screen("panel");
  await Promise.all([renderMode(), renderPasswords(), loadPeople()]);
}

(async () => {
  let entered = false;
  await api.onAuthChange((event, session) => {
    if (session && !entered && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) { entered = true; setTimeout(() => enter(session), 0); }
  });
  const session = await api.getSession();
  if (session && !entered) { entered = true; await enter(session); }
  else if (!session) screen("adminLogin");
})().catch((e) => { screen("loading"); status("loadMsg", `Erreur : ${e.message || e}`, true); });
