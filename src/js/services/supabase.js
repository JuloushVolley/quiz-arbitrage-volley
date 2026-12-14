// Accès à Supabase pour le quiz : mode d'accès, questions, signalements.
// La sécurité réelle est assurée côté serveur par les règles et fonctions de supabase/schema.sql.
// Chaque appel précise l'espace du site (config.space) : CRA et CDA partagent les questions, pas les accès.
import config from "../config.js";

const SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const PAGE = 1000; // nombre maximal de lignes renvoyées par requête
let clientPromise;

export function getClient() {
  clientPromise ||= import(SDK_URL).then(({ createClient }) =>
    createClient(config.supabaseUrl, config.supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } }));
  return clientPromise;
}

export const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};
export const rpc = async (name, args = {}) => unwrap(await (await getClient()).rpc(name, args));

const toQuestion = (r) => ({
  id: r.id, family: r.family, theme: r.theme, question: r.question, options: r.options,
  explanation: r.explanation, reference: r.reference, vf: r.is_vf, diagram: r.diagram || null,
});

/** Mode d'accès actif : "public" | "password" | "codes". */
export const getAccessMode = () => rpc("access_mode", { p_space: config.space });

/** Mode public : lecture directe des questions. */
export async function loadQuestions() {
  const sb = await getClient();
  const out = [];
  for (let from = 0; ; from += PAGE) {
    const rows = unwrap(await sb.from("questions")
      .select("id,family,theme,question,options,explanation,reference,is_vf,diagram")
      .order("position").range(from, from + PAGE - 1));
    out.push(...rows.map(toQuestion));
    if (rows.length < PAGE) break;
  }
  return out;
}

/** Mode mot de passe : { ok: true, questions } ou { ok: false, reason: "wrong" | "throttled" | "mode" }. */
export async function questionsWithPassword(password) {
  const res = await rpc("questions_with_password", { p_password: password, p_space: config.space });
  return res.ok ? { ok: true, questions: res.questions.map(toQuestion) } : res;
}

/** Mode codes : { ok: true, codeId, name, questions } ou { ok: false, reason: "wrong" | "pending" | "rejected" | "devices_full" | "device" | "throttled" | "mode" }. */
export async function questionsWithCode(code, device) {
  const res = await rpc("questions_with_code", { p_code: code, p_device: device, p_space: config.space });
  return res.ok ? { ok: true, codeId: res.code_id, name: res.name, questions: res.questions.map(toQuestion) } : res;
}

/** Demande d'inscription : { ok: true, code } ou { ok: false, reason: "invalid" | "consent" | "exists" | "throttled" | "full" | "mode" }. */
export const requestAccess = (fullName, email, consent) =>
  rpc("request_access", { p_full_name: fullName, p_email: email, p_consent: consent, p_space: config.space });

/** Signalement : { ok: true } ou { ok: false, reason: "unknown" | "invalid" | "throttled" }. */
export const reportQuestion = (questionId, reason, comment) =>
  rpc("report_question", { p_question_id: questionId, p_reason: reason, p_comment: comment, p_space: config.space });
