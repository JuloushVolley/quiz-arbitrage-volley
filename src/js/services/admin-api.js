// Appels d'administration. Chaque fonction Supabase vérifie le code administrateur à chaque appel
// (avec limitation des essais) : le navigateur ne détient aucun droit particulier.
import { rpc } from "./supabase.js";
import config from "../config.js";

export class AdminError extends Error {
  constructor(reason) {
    super({
      auth: "Code administrateur invalide ou désactivé.",
      throttled: "Trop d'essais. Réessaie dans 15 minutes.",
      space: `Ce code administrateur n'appartient pas à la ${config.org}.`,
      self: "Impossible sur ton propre code administrateur.",
      too_short: "Le mot de passe doit faire au moins 10 caractères.",
      invalid: "Données invalides.",
    }[reason] || `Erreur (${reason})`);
    this.reason = reason;
  }
}

/** Crée l'API d'administration liée à un code admin. */
export function createAdminApi(code) {
  const call = async (name, args = {}) => {
    const res = await rpc(name, { p_code: code, ...args });
    if (!res || !res.ok) throw new AdminError(res?.reason || "inconnue");
    return res.data;
  };
  return {
    login: () => call("admin_login", { p_space: config.space }),   // renvoie { id, label, space, mode }
    setMode: (mode) => call("admin_set_mode", { p_mode: mode }),
    // signalements
    reports: (status) => call("admin_reports", { p_status: status }),
    setReportStatus: (questionId, status) => call("admin_set_report_status", { p_question_id: questionId, p_status: status }),
    deleteReport: (id) => call("admin_delete_report", { p_id: id }),
    // mots de passe partagés
    passwords: () => call("admin_passwords"),
    addPassword: (label, password) => call("admin_add_password", { p_label: label, p_password: password }),
    setPasswordActive: (id, active) => call("admin_set_password_active", { p_id: id, p_active: active }),
    deletePassword: (id) => call("admin_delete_password", { p_id: id }),
    // codes d'accès personnels
    codes: () => call("admin_codes_list"),
    generateCodes: (people) => call("admin_generate_codes", { p_people: people }),
    regenerateCode: (id) => call("admin_regenerate_code", { p_id: id }),
    resetDevices: (id) => call("admin_reset_devices", { p_id: id }),
    updateCode: (id, patch) => call("admin_update_code", { p_id: id, p_patch: patch }),
    deleteCode: (id) => call("admin_delete_code", { p_id: id }),
    // codes administrateur
    admins: () => call("admin_admins"),
    addAdmin: (label) => call("admin_add_admin", { p_label: label }),
    setAdminActive: (id, active) => call("admin_set_admin_active", { p_id: id, p_active: active }),
    deleteAdmin: (id) => call("admin_delete_admin", { p_id: id }),
  };
}
