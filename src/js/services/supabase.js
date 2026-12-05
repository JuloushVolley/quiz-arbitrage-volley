// Accès à Supabase pour le quiz : mode d'accès, questions, signalements.
// La sécurité réelle est assurée côté serveur par les règles et fonctions de supabase/schema.sql.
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
  explanation: r.explanation, reference: r.reference, vf: r.is_vf,
});

/** Mode d'accès actif : "public" | "password" | "codes". */
export const getAccessMode = () => rpc("access_mode");

/** Mode public : lecture directe des questions. */
export async function loadQuestions() {
  const sb = await getClient();
  const out = [];
  for (let from = 0; ; from += PAGE) {
    const rows = unwrap(await sb.from("questions")
      .select("id,family,theme,question,options,explanation,reference,is_vf")
      .order("position").range(from, from + PAGE - 1));
    out.push(...rows.map(toQuestion));
    if (rows.length < PAGE) break;
  }
  return out;
}

/** Mode mot de passe : { ok: true, questions } ou { ok: false, reason: "wrong" | "throttled" | "mode" }. */
export async function questionsWithPassword(password) {
  const res = await rpc("questions_with_password", { p_password: password });
  return res.ok ? { ok: true, questions: res.questions.map(toQuestion) } : res;
}

/** Mode codes : { ok: true, codeId, name, questions } ou { ok: false, reason: "wrong" | "throttled" | "mode" }. */
export async function questionsWithCode(code) {
  const res = await rpc("questions_with_code", { p_code: code });
  return res.ok ? { ok: true, codeId: res.code_id, name: res.name, questions: res.questions.map(toQuestion) } : res;
}

/** Signalement : { ok: true } ou { ok: false, reason: "unknown" | "invalid" | "throttled" }. */
export const reportQuestion = (questionId, reason, comment) =>
  rpc("report_question", { p_question_id: questionId, p_reason: reason, p_comment: comment });
