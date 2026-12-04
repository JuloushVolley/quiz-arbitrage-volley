// Écrans d'accès : connexion par e-mail (mode comptes), mot de passe (mode mot de passe), barre utilisateur.
import { $, status, isEmail } from "./dom.js";

/** Formulaire avec gestion de l'état « envoi en cours » et des messages. */
function bindForm(formId, buttonId, msgId, handler) {
  $(formId).addEventListener("submit", async (e) => {
    e.preventDefault();
    $(buttonId).disabled = true;
    try { await handler(); }
    catch (err) { status(msgId, `${err.message || err}`, true); }
    finally { $(buttonId).disabled = false; }
  });
}

export function createEmailLogin({ onSubmit }) {
  bindForm("loginForm", "sendBtn", "loginMsg", async () => {
    const email = $("email").value.trim().toLowerCase();
    if (!isEmail(email)) return status("loginMsg", "Adresse e-mail invalide.", true);
    status("loginMsg", "Envoi en cours…");
    try { await onSubmit(email); }
    catch (err) { throw new Error(`Envoi impossible : ${err.message || err}. Réessaie dans une minute.`); }
    status("loginMsg", "C'est envoyé ! Ouvre le lien reçu par e-mail sur cet appareil. Si ton adresse n'est pas sur la liste de la CRA, l'accès sera refusé.");
  });
}

const REASONS = {
  wrong: "Mot de passe incorrect.",
  throttled: "Trop d'essais. Réessaie dans 15 minutes.",
  mode: "L'accès par mot de passe n'est plus actif : recharge la page.",
};

export function createPasswordLogin({ onSubmit }) {
  bindForm("passForm", "passBtn", "passMsg", async () => {
    const password = $("password").value;
    if (!password) return;
    status("passMsg", "Vérification…");
    const res = await onSubmit(password, $("remember").checked);
    if (!res.ok) status("passMsg", REASONS[res.reason] || "Accès refusé.", true);
  });
}

export function createUserBar({ onLogout }) {
  for (const id of ["logout", "logout2"]) $(id).addEventListener("click", onLogout);
  return {
    set(label, { admin = false, logoutText = "Se déconnecter" } = {}) {
      $("bar-user").hidden = !label;
      $("who").textContent = label || "";
      $("adminLink").hidden = !admin;
      $("logout").textContent = logoutText;
    },
  };
}
