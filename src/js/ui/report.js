// Fenêtre « Signaler une erreur » sur une question (quiz et correction).
import { $, esc, status } from "./dom.js";

export const REASONS = {
  answer: "La bonne réponse est fausse",
  ambiguous: "Question ambiguë, plusieurs réponses possibles",
  explanation: "Explication ou référence de règle erronée",
  typo: "Faute de frappe ou d'orthographe",
  other: "Autre",
};

const ERRORS = {
  throttled: "Trop de signalements envoyés depuis ta connexion. Réessaie dans une heure.",
  denied: "Tu dois être connecté pour signaler une question.",
  unknown: "Question introuvable : recharge la page.",
  invalid: "Choisis un motif.",
};

export function createReportDialog({ send }) {
  const dlg = $("reportDlg");
  let current = null;

  $("reportReasons").innerHTML = Object.entries(REASONS).map(([k, label]) =>
    `<label><input type="radio" name="reason" value="${k}" required> <span>${esc(label)}</span></label>`).join("");

  const close = () => { if (dlg.open) dlg.close(); };
  $("reportCancel").addEventListener("click", close);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); }); // clic sur le fond

  $("reportForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const reason = $("reportForm").querySelector("input[name=reason]:checked")?.value;
    if (!reason) return status("reportMsg", ERRORS.invalid, true);
    $("reportSend").disabled = true;
    status("reportMsg", "Envoi…");
    try {
      const res = await send(current.id, reason, $("reportComment").value.trim());
      if (!res.ok) return status("reportMsg", ERRORS[res.reason] || "Envoi impossible.", true);
      status("reportMsg", "Merci ! Ton signalement a été transmis aux administrateurs.");
      setTimeout(close, 1500);
    } catch (err) {
      status("reportMsg", `Envoi impossible : ${err.message || err}`, true);
    } finally {
      $("reportSend").disabled = false;
    }
  });

  return {
    open(question) {
      current = question;
      $("reportForm").reset();
      $("reportQ").textContent = `[${question.id}] ${question.question}`;
      status("reportMsg", "");
      dlg.showModal();
    },
  };
}
