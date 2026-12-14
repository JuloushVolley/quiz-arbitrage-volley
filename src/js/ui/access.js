// Écrans d'accès : mot de passe (mode mot de passe), code personnel (mode codes), barre utilisateur.
import { $, status, isEmail } from "./dom.js";
import config from "../config.js";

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
  wrong: "Clé inconnue ou accès désactivé. Vérifie-la, ou fais une demande d'accès.",
  rejected: `Cette demande d'accès a été refusée. Contacte ta ${config.org} si besoin.`,
  devices_full: `Cet accès est déjà utilisé sur 2 appareils. Si tu as changé d'appareil, demande à la ${config.org} de réinitialiser tes appareils, puis réessaie.`,
  device: "Ton navigateur bloque l'enregistrement local (navigation privée ?). Ouvre le site dans une fenêtre normale.",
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

const REQUEST_REASONS = {
  invalid: "Vérifie ton nom (au moins 3 caractères) et ton adresse e-mail.",
  consent: "Coche la case d'accord pour envoyer ta demande.",
  exists: `Une demande existe déjà pour cette adresse. Utilise ton lien personnel ou l'appareil de ta première demande, sinon contacte ta ${config.org}.`,
  throttled: "Trop de demandes depuis cette connexion. Réessaie dans une heure.",
  full: "Trop de demandes en attente pour le moment. Réessaie plus tard.",
  mode: "Les inscriptions ne sont pas ouvertes : recharge la page.",
};

/** Formulaire « Demander un accès ». onSubmit(nom, email, accord) -> { ok, reason } */
export function createRequestForm({ onSubmit }) {
  bindForm("reqForm", "reqBtn", "reqMsg", async () => {
    const name = $("reqName").value.trim(), email = $("reqEmail").value.trim().toLowerCase();
    if (name.length < 3 || !isEmail(email)) return status("reqMsg", REQUEST_REASONS.invalid, true);
    if (!$("reqConsent").checked) return status("reqMsg", REQUEST_REASONS.consent, true);
    status("reqMsg", "Envoi…");
    const res = await onSubmit(name, email, true);
    if (!res.ok) status("reqMsg", REQUEST_REASONS[res.reason] || "Demande impossible pour le moment.", true);
  });
}

/** Écran d'attente : vérification automatique toutes les 30 s, lien personnel à garder. */
export function createWaitScreen({ onCheck, onCancel }) {
  let timer = null, busy = false;
  const check = async (manual) => {
    if (busy) return;
    busy = true;
    if (manual) status("waitMsg", "Vérification…");
    try {
      const res = await onCheck();
      if (res === "pending") status("waitMsg", `Toujours en attente (vérifié à ${new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}).`);
    } catch { status("waitMsg", "Pas de connexion pour le moment, nouvel essai bientôt.", true); }
    finally { busy = false; }
  };
  const stop = () => { clearInterval(timer); timer = null; };
  $("waitCheck").addEventListener("click", () => check(true));
  $("waitCopy").addEventListener("click", async () => {
    const input = $("waitLink");
    try { await navigator.clipboard.writeText(input.value); } catch { input.select(); document.execCommand("copy"); }
    $("waitCopy").textContent = "Lien copié";
    setTimeout(() => { $("waitCopy").textContent = "Copier le lien"; }, 2000);
  });
  $("waitCancel").addEventListener("click", () => { stop(); onCancel(); });
  // revenir sur l'onglet déclenche une vérification immédiate
  document.addEventListener("visibilitychange", () => { if (timer && !document.hidden) check(false); });
  return {
    start(name, link) {
      $("waitWho").textContent = name ? `Demande enregistrée au nom de ${name}.` : "Demande enregistrée.";
      $("waitLink").value = link;
      status("waitMsg", "");
      stop();
      timer = setInterval(() => check(false), 30000);
    },
    stop,
  };
}

export function createUserBar({ onLogout }) {
  let link = null;
  $("logout").addEventListener("click", onLogout);
  $("myLink").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(link); $("myLink").textContent = "Lien copié"; }
    catch { window.prompt("Ton lien personnel :", link); }
    setTimeout(() => { $("myLink").textContent = "Mon lien personnel"; }, 2000);
  });
  return {
    /** label : texte affiché ; personalLink : lien à copier (mode inscription), facultatif */
    set(label, personalLink = null) {
      link = personalLink;
      $("bar-user").hidden = !label;
      $("who").textContent = label || "";
      $("myLink").hidden = !personalLink;
    },
  };
}
