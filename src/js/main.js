// Point d'entrée du quiz. Le mode d'accès est lu dans Supabase au démarrage :
//   public   -> questions lisibles par tous
//   password -> mot de passe demandé, vérifié par Supabase
//   codes    -> code personnel envoyé par l'administration (ou lien direct contenant le code)
import * as api from "./services/supabase.js";
import { draw, createRun, summarize } from "./core/engine.js";
import { seenStore, history, secret, savedCode } from "./core/storage.js";
import { $, show, status } from "./ui/dom.js";
import { createHome } from "./ui/home.js";
import { createQuiz } from "./ui/quiz.js";
import { createResults } from "./ui/results.js";
import { createPasswordLogin, createCodeLogin, createUserBar } from "./ui/access.js";
import { createReportDialog } from "./ui/report.js";

const state = { bank: [], userId: null, seen: new Set(), mode: null };

// ---------------------------------------------------------------- quiz
const report = createReportDialog({ send: api.reportQuestion });
const openReport = (question) => report.open(question);

const markSeen = (id) => {
  if (state.seen.has(id)) return;
  state.seen.add(id);
  seenStore.save(state.userId, state.seen);
};

const home = createHome({
  getBank: () => state.bank,
  getSeen: () => state.seen,
  onStart(pool, n, label) {
    const res = draw(pool, n, state.seen);
    state.seen = res.seen;
    seenStore.save(state.userId, state.seen);
    quiz.start(createRun(res.questions, label), res.cycle);
  },
  onResetSeen() { state.seen = new Set(); seenStore.save(state.userId, state.seen); },
});

const quiz = createQuiz({
  onSeen: markSeen,
  onReport: openReport,
  onFinish(run) {
    const s = summarize(run);
    history.push({
      d: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
      t: run.label.length > 40 ? run.label.slice(0, 38) + "…" : run.label,
      s: s.correct, n: s.total,
    });
    results.show(run);
  },
  onQuit: goHome,
});

const results = createResults({
  onRedo: (questions) => quiz.start(createRun(questions, "Révision des erreurs"), false),
  onNew: goHome,
  onReport: openReport,
});

function goHome() { home.render(); show("home"); }

function open(bank, userId = null) {
  state.bank = bank;
  state.userId = userId;
  state.seen = seenStore.load(userId);
  goHome();
}

// ---------------------------------------------------------------- accès
const userBar = createUserBar({
  onLogout() {
    state.bank = [];
    userBar.set(null);
    if (state.mode === "password") { secret.clear(); show("pass"); }
    else { savedCode.clear(); show("codeScreen"); }
  },
});

async function startPublic() {
  open(await api.loadQuestions());
}

async function startPassword() {
  const unlock = async (password, remember) => {
    const res = await api.questionsWithPassword(password);
    if (res.ok) {
      remember ? secret.save(password) : secret.clear();
      userBar.set("Accès par mot de passe");
      open(res.questions);
    }
    return res;
  };
  createPasswordLogin({ onSubmit: unlock });
  const saved = secret.load();
  if (saved && (await unlock(saved, true)).ok) return;
  secret.clear();
  show("pass");
}

/** Code passé dans le lien reçu par e-mail : https://…/#VB-7K3M-Q9TX */
function codeFromLink() {
  const raw = decodeURIComponent(location.hash.slice(1));
  if (!/^[A-Za-z0-9-]{8,14}$/.test(raw)) return null;
  window.history.replaceState(null, "", location.pathname + location.search); // le code ne reste pas dans la barre d'adresse
  return raw;
}

async function startCodes() {
  const unlock = async (code, remember) => {
    const res = await api.questionsWithCode(code);
    if (res.ok) {
      remember ? savedCode.save(code) : savedCode.clear();
      const first = (res.name || "").split(" ")[0];
      userBar.set(first ? `Bonjour ${first}` : "Accès par code personnel");
      open(res.questions, `code-${res.codeId}`);
    }
    return res;
  };
  createCodeLogin({ onSubmit: unlock });
  const fromLink = codeFromLink();
  if (fromLink) {
    if ((await unlock(fromLink, true)).ok) return;
    $("codeInput").value = fromLink;
  }
  const saved = savedCode.load();
  if (saved && (await unlock(saved, true)).ok) return;
  savedCode.clear();
  show("codeScreen");
  if (fromLink) status("codeMsg", "Ce code n'est plus valide. Demande un nouveau code à ta CRA.", true);
}

const START = { public: startPublic, password: startPassword, codes: startCodes };

(async () => {
  state.mode = await api.getAccessMode();
  if (!START[state.mode]) throw new Error(`mode d'accès inconnu : ${state.mode}`);
  await START[state.mode]();
})().catch((e) => {
  show("loading");
  status("loadMsg", `Le quiz n'a pas pu démarrer : ${e.message || e}. Si le problème persiste, préviens ta CRA.`, true);
});
