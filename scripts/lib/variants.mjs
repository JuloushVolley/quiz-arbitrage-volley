// Les sites construits à partir du même code. Ils partagent la banque de questions (Supabase),
// mais chacun a son espace : mode d'accès, inscriptions, mots de passe, signalements et codes admin séparés.
//   dir   : sous-dossier de publication ("" = racine du site)
//   space : identifiant de l'espace dans Supabase (table public.spaces)
//   theme : dossier variants/<nom>/ contenant theme.css (et header.html facultatif) ; null = visuel d'origine
export const VARIANTS = [
  {
    space: "cra",
    dir: "",
    org: "CRA",
    orgLong: "Commission Régionale d'Arbitrage",
    title: "Quiz arbitrage volley",
    theme: null,
  },
  {
    space: "cda",
    dir: "cda",
    org: "CDA",
    orgLong: "Commission Départementale d'Arbitrage",
    title: "Quiz arbitrage · CDA",
    theme: "cda",
    fonts: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700&display=swap",
  },
];
