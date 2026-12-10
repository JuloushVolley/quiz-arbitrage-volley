// Lecture de la configuration : variables d'environnement, complétées par un fichier .env local s'il existe.
import { readFileSync, existsSync } from "node:fs";

export function loadEnv(file = ".env") {
  const env = { ...process.env };
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && env[m[1]] === undefined) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return env;
}

/** Vérifie la configuration Supabase. Lève une erreur claire en cas de problème. */
export function resolveConfig(env) {
  const supabaseUrl = (env.SUPABASE_URL || "").trim().replace(/\/$/, "");
  const supabaseKey = (env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY || "").trim();
  if (!/^https:\/\/[^\s/]+$/i.test(supabaseUrl)) throw new Error("SUPABASE_URL manquant ou invalide (https://xxxx.supabase.co)");
  if (!supabaseKey) throw new Error("SUPABASE_PUBLISHABLE_KEY manquant");
  if (isSecretKey(supabaseKey)) throw new Error("Clé SECRÈTE détectée : utilise la clé publishable (ou anon), jamais service_role / secret");
  return { supabaseUrl, supabaseKey };
}

export function isSecretKey(key) {
  if (/^sb_secret_/i.test(key)) return true;
  const parts = key.split(".");
  if (parts.length === 3) {
    try { return JSON.parse(Buffer.from(parts[1], "base64url").toString()).role === "service_role"; } catch { return false; }
  }
  return false;
}
