// Accès à Supabase : mode d'accès, questions, connexion et administration.
// La sécurité réelle est assurée côté serveur par les règles RLS et les fonctions de supabase/schema.sql.
import config from "../config.js";

const SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const PAGE = 1000; // nombre maximal de lignes renvoyées par requête
let clientPromise;

export function getClient() {
  clientPromise ||= import(SDK_URL).then(({ createClient }) => createClient(config.supabaseUrl, config.supabaseKey));
  return clientPromise;
}

const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};
const call = async (fn) => fn(await getClient());

const toQuestion = (r) => ({
  id: r.id, family: r.family, theme: r.theme, question: r.question, options: r.options,
  explanation: r.explanation, reference: r.reference, vf: r.is_vf,
});

// ---- Mode d'accès actif : "public" | "password" | "accounts"
export const getAccessMode = () => call(async (sb) => unwrap(await sb.rpc("access_mode")));

// ---- Questions (mode public, ou mode comptes une fois connecté)
export const loadQuestions = () => call(async (sb) => {
  const out = [];
  for (let from = 0; ; from += PAGE) {
    const rows = unwrap(await sb.from("questions")
      .select("id,family,theme,question,options,explanation,reference,is_vf")
      .order("position").range(from, from + PAGE - 1));
    out.push(...rows.map(toQuestion));
    if (rows.length < PAGE) break;
  }
  return out;
});

/** Mode mot de passe. Renvoie { ok: true, questions } ou { ok: false, reason: "wrong" | "throttled" | "mode" }. */
export const questionsWithPassword = (password) => call(async (sb) => {
  const res = unwrap(await sb.rpc("questions_with_password", { p_password: password }));
  return res.ok ? { ok: true, questions: res.questions.map(toQuestion) } : res;
});

// ---- Connexion par lien magique (mode comptes, et administrateurs dans tous les modes)
export const getSession = () => call(async (sb) => unwrap(await sb.auth.getSession()).session);
export const onAuthChange = (callback) => call((sb) => sb.auth.onAuthStateChange((event, session) => callback(event, session)));
export const sendMagicLink = (email, redirectTo) =>
  call(async (sb) => unwrap(await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } })));
export const signOut = () => call((sb) => sb.auth.signOut());
export const isAllowed = () => call(async (sb) => Boolean(unwrap(await sb.rpc("is_allowed"))));
export const isAdmin = () => call(async (sb) => Boolean(unwrap(await sb.rpc("is_admin"))));

// ---- Administration : mode d'accès
export const setAccessMode = (mode) =>
  call(async (sb) => unwrap(await sb.from("app_settings").update({ access_mode: mode, updated_at: new Date().toISOString() }).eq("id", true)));

// ---- Administration : mots de passe (stockés hachés côté serveur)
export const listPasswords = () => call(async (sb) => unwrap(await sb.from("access_passwords").select("id,label,active,created_at").order("created_at")));
export const addPassword = (label, password) => call(async (sb) => unwrap(await sb.rpc("add_access_password", { p_label: label, p_password: password })));
export const updatePassword = (id, patch) => call(async (sb) => unwrap(await sb.from("access_passwords").update(patch).eq("id", id)));
export const removePassword = (id) => call(async (sb) => unwrap(await sb.from("access_passwords").delete().eq("id", id)));

// ---- Administration : arbitres autorisés
export const listAllowed = () => call(async (sb) => unwrap(await sb.from("allowed_emails").select("*").order("email")));
export const addAllowed = (items) => call(async (sb) => unwrap(await sb.from("allowed_emails").upsert(items, { onConflict: "email", ignoreDuplicates: true })));
export const updateAllowed = (email, patch) => call(async (sb) => unwrap(await sb.from("allowed_emails").update(patch).eq("email", email)));
export const removeAllowed = (email) => call(async (sb) => unwrap(await sb.from("allowed_emails").delete().eq("email", email)));

// ---- Signalements d'erreurs
/** Renvoie { ok: true } ou { ok: false, reason: "unknown" | "invalid" | "denied" | "throttled" }. */
export const reportQuestion = (questionId, reason, comment) =>
  call(async (sb) => unwrap(await sb.rpc("report_question", { p_question_id: questionId, p_reason: reason, p_comment: comment })));
export const listReports = (status) => call(async (sb) => unwrap(await sb.from("question_reports")
  .select("id,question_id,reason,comment,reporter_email,status,created_at")
  .eq("status", status).order("created_at", { ascending: false }).limit(500)));
export const updateReport = (id, patch) => call(async (sb) => unwrap(await sb.from("question_reports").update(patch).eq("id", id)));
export const removeReport = (id) => call(async (sb) => unwrap(await sb.from("question_reports").delete().eq("id", id)));
export const getQuestionsByIds = (ids) => call(async (sb) =>
  ids.length ? unwrap(await sb.from("questions").select("id,question,options,reference").in("id", ids)) : []);
