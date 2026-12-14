// Stockage local du navigateur (préférences, historique, questions déjà vues).
// Toutes les lectures/écritures sont protégées : le site fonctionne même si le stockage est indisponible.
// Les sites CRA et CDA partagent le même domaine (github.io) : les clés de la CDA sont préfixées « vq-cda- »
// pour que progression, clé d'accès et appareil restent séparés. La CRA garde ses clés historiques « vq- ».
import config from "../config.js";

/** Nom de clé localStorage propre à l'espace du site. */
export const storageKey = (name) => (config.space === "cra" ? `vq-${name}` : `vq-${config.space}-${name}`);

const safe = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* stockage plein ou bloqué */ }
  },
};

const KEYS = {
  themes: storageKey("cats"),
  count: storageKey("num"),
  history: storageKey("hist"),
  secret: storageKey("pass"),
  code: storageKey("code"),
  seen: (userId) => storageKey(userId ? `seen-${userId}` : "seen"),
};

export const prefs = {
  themes: (all) => safe.get(KEYS.themes, all),
  setThemes: (list) => safe.set(KEYS.themes, list),
  count: (fallback) => safe.get(KEYS.count, fallback),
  setCount: (n) => safe.set(KEYS.count, n),
};

export const seenStore = {
  load: (userId) => new Set(safe.get(KEYS.seen(userId), [])),
  save: (userId, set) => safe.set(KEYS.seen(userId), [...set]),
};

export const history = {
  list: () => safe.get(KEYS.history, []),
  push(entry) {
    const h = safe.get(KEYS.history, []);
    h.unshift(entry);
    safe.set(KEYS.history, h.slice(0, 20));
  },
  clear() { try { localStorage.removeItem(KEYS.history); } catch { /* indisponible */ } },
};

// Mot de passe d'accès mémorisé (mode mot de passe, si « Se souvenir sur cet appareil » est coché)
export const secret = {
  load: () => safe.get(KEYS.secret, null),
  save: (value) => safe.set(KEYS.secret, value),
  clear() { try { localStorage.removeItem(KEYS.secret); } catch { /* indisponible */ } },
};

// Code d'accès personnel mémorisé (mode codes, si « Se souvenir sur cet appareil » est coché)
export const savedCode = {
  load: () => safe.get(KEYS.code, null),
  save: (value) => safe.set(KEYS.code, value),
  clear() { try { localStorage.removeItem(KEYS.code); } catch { /* indisponible */ } },
};

/** Identifiant aléatoire de cet appareil (limite de 2 appareils par accès). Jamais effacé par « Quitter ». */
export function deviceId() {
  const KEY = storageKey("device");
  try {
    let id = localStorage.getItem(KEY);
    if (!/^[0-9a-f]{32}$/.test(id || "")) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  }
}
