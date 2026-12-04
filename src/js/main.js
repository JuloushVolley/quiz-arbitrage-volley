// Point d'entrée du quiz. Le mode d'accès est lu dans Supabase au démarrage :
//   public   -> questions lisibles par tous
//   password -> mot de passe demandé, vérifié par Supabase
//   accounts -> connexion par e-mail, liste d'arbitres autorisés
import * as api from "./services/supabase.js";
import { draw, createRun, summarize } from "./core/engine.js";
import { seenStore, history, secret } from "./core/storage.js";
import { show, status } from "./ui/dom.js";
import { createHome } from "./ui/home.js";
import { createQuiz } from "./ui/quiz.js";
import { createResults } from "./ui/results.js";
import { createEmailLogin, createPasswordLogin, createUserBar } from "./ui/access.js";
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
  async onLogout() {
    state.bank = [];
    userBar.set(null);
    if (state.mode === "password") { secret.clear(); show("pass"); }
    else { await api.signOut(); show("login"); }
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
      userBar.set("Accès par mot de passe", { logoutText: "Quitter" });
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

async function startAccounts() {
  let entering = false;
  createEmailLogin({ onSubmit: (email) => api.sendMagicLink(email, location.origin + location.pathname) });

  async function enter(session) {
    if (entering || (state.userId === session.user.id && state.bank.length)) return;
    entering = true;
    userBar.set(session.user.email);
    show("loading");
    try {
      if (!(await api.isAllowed())) return show("denied");
      userBar.set(session.user.email, { admin: await api.isAdmin() });
      const bank = await api.loadQuestions();
      if (!bank.length) return show("denied");
      open(bank, session.user.id);
    } catch (e) {
      status("loadMsg", `Impossible de charger les questions : ${e.message || e}`, true);
    } finally {
      entering = false;
    }
  }

  await api.onAuthChange((event, session) => {
    if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) setTimeout(() => enter(session), 0);
    if (event === "SIGNED_OUT") { state.bank = []; userBar.set(null); show("login"); }
  });
  const session = await api.getSession();
  session ? enter(session) : show("login");
}

const START = { public: startPublic, password: startPassword, accounts: startAccounts };

(async () => {
  state.mode = await api.getAccessMode();
  if (!START[state.mode]) throw new Error(`mode d'accès inconnu : ${state.mode}`);
  await START[state.mode]();
})().catch((e) => {
  show("loading");
  status("loadMsg", `Le quiz n'a pas pu démarrer : ${e.message || e}. Si le problème persiste, préviens ta CRA.`, true);
});
