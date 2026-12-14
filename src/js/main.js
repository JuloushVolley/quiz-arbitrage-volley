// Point d'entrée du quiz. Le mode d'accès est lu dans Supabase au démarrage :
//   public   -> questions lisibles par tous
//   password -> mot de passe demandé, vérifié par Supabase
//   codes    -> demande d'inscription validée par l'administration ; le navigateur garde la clé personnelle
//               (lien personnel https://…/#VB-XXXX-XXXX pour un autre appareil)
import * as api from "./services/supabase.js";
import config from "./config.js";
import { draw, createRun, summarize } from "./core/engine.js";
import { seenStore, history, secret, savedCode, deviceId } from "./core/storage.js";
import { $, show, status } from "./ui/dom.js";
import { createHome } from "./ui/home.js";
import { createQuiz } from "./ui/quiz.js";
import { createResults } from "./ui/results.js";
import { createPasswordLogin, createCodeLogin, createRequestForm, createWaitScreen, createUserBar } from "./ui/access.js";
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
    if (state.mode === "codes" && !window.confirm("Tu vas quitter le quiz sur cet appareil. Pour revenir, il te faudra ton lien personnel (bouton « Mon lien personnel »). Continuer ?")) return;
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

const CODE_DEVICES_FULL = `Cet accès est déjà utilisé sur 2 appareils. Si tu as changé d'appareil, demande à la ${config.org} de réinitialiser tes appareils, puis réessaie.`;

const personalLink = (code) => {
  const c = code.replace(/[^A-Za-z0-9]/g, "").toUpperCase().replace(/^VB/, "");
  return `${new URL(".", location.href).href}#VB-${c.slice(0, 4)}-${c.slice(4)}`;
};

async function startCodes() {
  // Tente d'entrer avec une clé. Renvoie la réponse du serveur ; si la demande est en attente, affiche l'écran d'attente.
  const unlock = async (code, remember) => {
    const res = await api.questionsWithCode(code, deviceId());
    if (res.ok) {
      wait.stop();
      remember ? savedCode.save(code) : savedCode.clear();
      const first = (res.name || "").split(" ")[0];
      userBar.set(first ? `Bonjour ${first}` : "Accès personnel", personalLink(code));
      open(res.questions, `code-${res.codeId}`);
    } else if (res.reason === "pending") {
      savedCode.save(code);                      // la clé doit rester sur l'appareil pour entrer après validation
      wait.start(res.name, personalLink(code));
      show("waitScreen");
    }
    return res;
  };
  const wait = createWaitScreen({
    async onCheck() {
      const code = savedCode.load();
      if (!code) return "gone";
      const res = await unlock(code, true);
      if (res.ok) return "ok";
      if (res.reason === "pending") return "pending";
      wait.stop();
      if (res.reason === "devices_full") { devicesFull(code); return res.reason; }
      savedCode.clear();
      show("codeScreen");
      if (res.reason === "rejected") status("reqMsg", `Ta demande d'accès a été refusée. Contacte ta ${config.org} si besoin.`, true);
      return res.reason;
    },
    onCancel() { savedCode.clear(); show("codeScreen"); },
  });
  createCodeLogin({ onSubmit: unlock });
  createRequestForm({
    async onSubmit(name, email, consent) {
      const res = await api.requestAccess(name, email, consent);
      if (!res.ok) return res;
      savedCode.save(res.code);
      wait.start(name, personalLink(res.code));
      show("waitScreen");
      return res;
    },
  });

  // accès déjà utilisé sur 2 autres appareils : on garde la clé pour réessayer après réinitialisation par la commission
  const devicesFull = (code) => {
    savedCode.save(code);
    $("codeInput").value = code;
    $("codeBox").open = true;
    show("codeScreen");
    status("codeMsg", CODE_DEVICES_FULL, true);
  };

  const fromLink = codeFromLink();
  if (fromLink) {
    const res = await unlock(fromLink, true);
    if (res.ok || res.reason === "pending") return;
    if (res.reason === "devices_full") return devicesFull(fromLink);
    $("codeInput").value = fromLink;
  }
  const saved = savedCode.load();
  if (saved && !fromLink) {
    const res = await unlock(saved, true);
    if (res.ok || res.reason === "pending") return;
    if (res.reason === "devices_full") return devicesFull(saved);
  }
  savedCode.clear();
  show("codeScreen");
  if (fromLink) {
    $("codeBox").open = true;
    status("codeMsg", `Ce lien n'est plus valide (accès désactivé ou refusé). Fais une nouvelle demande ou contacte ta ${config.org}.`, true);
  }
}

const START = { public: startPublic, password: startPassword, codes: startCodes };

(async () => {
  state.mode = await api.getAccessMode();
  if (!START[state.mode]) throw new Error(`mode d'accès inconnu : ${state.mode}`);
  await START[state.mode]();
})().catch((e) => {
  show("loading");
  status("loadMsg", `Le quiz n'a pas pu démarrer : ${e.message || e}. Si le problème persiste, préviens ta ${config.org}.`, true);
});
