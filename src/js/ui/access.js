// Écrans d'accès : mot de passe (mode mot de passe), code personnel (mode codes), barre utilisateur.
import { $, status } from "./dom.js";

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

const CODE_REASONS = {
  wrong: "Code inconnu ou désactivé. Vérifie-le, ou demande un nouveau code à ta CRA.",
  throttled: "Trop d'essais. Réessaie dans 15 minutes.",
  mode: "L'accès par code n'est plus actif : recharge la page.",
};

export function createCodeLogin({ onSubmit }) {
  bindForm("codeForm", "codeBtn", "codeMsg", async () => {
    const code = $("codeInput").value.trim();
    if (!code) return;
    status("codeMsg", "Vérification…");
    const res = await onSubmit(code, $("codeRemember").checked);
    if (!res.ok) status("codeMsg", CODE_REASONS[res.reason] || "Accès refusé.", true);
  });
}

export function createUserBar({ onLogout }) {
  $("logout").addEventListener("click", onLogout);
  return {
    set(label) {
      $("bar-user").hidden = !label;
      $("who").textContent = label || "";
    },
  };
}
