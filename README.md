# Quiz arbitrage volley

Quiz d'entraînement **non officiel** sur les Règles officielles FIVB 2025-2028 et les Consignes CFA FFvolley 2026-2027 :
1005 questions, tirage sans répétition, correction détaillée avec références de règles.

**Hébergement : GitHub Pages (le site) + Supabase (les questions et le contrôle d'accès).** Aucun autre service.

## Les 3 modes d'accès

Le mode se choisit dans la page **Administration** du site et s'applique immédiatement, sans redéployer.

| Mode         | Qui accède ?                                          | Bloquer quelqu'un                                            |
| ------------ | ----------------------------------------------------- | ------------------------------------------------------------ |
| Public       | Tout le monde                                         | Impossible                                                   |
| Mot de passe | Qui connaît un mot de passe actif                     | Par groupe : un mot de passe par ligue ou club, désactivable |
| Comptes      | Les adresses de la liste, via un lien reçu par e-mail | Individuellement : bouton « Bloquer »                        |

Dans tous les modes, le site publié sur GitHub Pages ne contient **aucune question** : elles sont servies par Supabase,
qui applique les règles d'accès côté serveur (RLS). Le dépôt GitHub peut donc être public.

## Architecture

```
├── content/                    Banque de questions — EXCLUE DE GIT (.gitignore), à sauvegarder à part
│   ├── questions/manual.js         QCM rédigés à la main
│   ├── questions/true-false.js     Affirmations vrai/faux
│   ├── generators/*.js             Cas pratiques générés (rotations, scores, sanctions, gestes…)
│   ├── index.js                    buildBank() : assemble la banque avec des identifiants stables
│   └── validate.js                 Contrôles de cohérence
├── src/                        Le site (HTML/CSS/JS natifs, modules ES, aucune dépendance)
│   ├── index.html                  Le quiz
│   ├── admin.html                  Administration (mode, mots de passe, arbitres)
│   ├── css/style.css
│   └── js/
│       ├── main.js                 Point d'entrée : lit le mode dans Supabase et démarre le bon accès
│       ├── admin.js                Page d'administration
│       ├── config.js               Généré au build (adresse et clé publique Supabase)
│       ├── core/                   Logique pure : engine.js (tirage, score), storage.js, categories.js, videos.js
│       ├── services/supabase.js    Tous les appels à Supabase
│       └── ui/                     Écrans : home, quiz, results, access, report (signalement), video (lecteur), dom
├── supabase/schema.sql         Tables, fonctions et règles de sécurité (à exécuter dans Supabase)
├── scripts/                    build.mjs (site), seed.mjs (import des questions), serve.mjs (serveur local)
├── tests/                      Tests automatiques (node:test, aucune dépendance)
├── .github/workflows/          ci.yml (tests + build) et deploy.yml (GitHub Pages)
├── .env.example                Modèle de configuration locale
└── .gitignore
```

Principes : la logique (`core/`) ne touche ni au DOM ni au réseau ; les écrans (`ui/`) ne savent pas d'où viennent les
questions ; `services/supabase.js` concentre tous les échanges ; `main.js` assemble le tout. La sécurité ne repose
jamais sur le navigateur : mots de passe vérifiés (et hachés) par Supabase, droits contrôlés par les règles RLS.

## Mise en place (une fois)

### 1. Supabase

1. Crée un projet sur supabase.com (région Europe).
2. _SQL Editor_ → colle et exécute `supabase/schema.sql` (à relancer après chaque mise à jour du projet : le script ne supprime aucune donnée).
3. Exécute ensuite la dernière ligne du fichier (« premier administrateur ») avec **ton** adresse.
4. Sur ton ordinateur : `npm run seed`, puis exécute `build/seed-questions.sql` dans le _SQL Editor_.
5. _Authentication → URL Configuration_ : _Site URL_ et _Redirect URLs_ = l'adresse GitHub Pages du site.
6. E-mails de connexion :
   - Modes public et mot de passe : seuls les administrateurs se connectent. Ajoute-les comme membres de
     l'organisation Supabase (_Organization → Team_) et le service d'e-mail intégré suffit.
   - Mode comptes : configure un SMTP personnalisé (_Authentication → Emails → SMTP Settings_, par ex. Brevo),
     sinon Supabase n'envoie les liens qu'aux membres de l'équipe.

### 2. GitHub

1. Crée un dépôt (public possible) et envoie ce dossier avec **git ou GitHub Desktop** (pour que `.gitignore` s'applique ;
   l'envoi par glisser-déposer sur github.com ignore `.gitignore` et publierait `content/`).
2. _Settings → Secrets and variables → Actions → Variables_ : `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY`
   (_Project Settings → API_ dans Supabase ; clé publique uniquement).
3. _Settings → Pages → Source : GitHub Actions_.
4. Chaque push sur `main` lance les tests puis publie le site.

### 3. Administration

Ouvre `https://<ton-site>/admin.html`, connecte-toi, choisis le mode, crée les mots de passe ou ajoute les arbitres.

## Commandes

Prérequis : Node.js 20 ou plus. Aucune installation de paquet nécessaire.

| Commande        | Effet                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------- |
| `npm test`      | Lance les tests (ceux de la banque sont ignorés si `content/` est absent, comme sur GitHub)  |
| `npm run build` | Construit le site dans `dist/` (lit `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY`, ou `.env`) |
| `npm run dev`   | Build puis serveur local sur http://localhost:8080 (avec un fichier `.env`)                  |
| `npm run seed`  | Génère `build/seed-questions.sql` à partir de `content/`                                     |

## Signalements d'erreurs

Chaque question a un bouton « Signaler une erreur » (pendant le quiz et dans la correction). L'utilisateur choisit un motif
et peut ajouter une précision (500 caractères maximum). Les signalements apparaissent dans **Administration → Signalements**,
regroupés par question, avec la bonne réponse actuelle et la référence de règle.

- Envoi uniquement via la fonction `report_question` : 20 signalements par heure et par connexion au maximum.
- En mode comptes, seuls les arbitres autorisés peuvent signaler (leur e-mail est alors joint au signalement).
- L'adresse IP n'est conservée que sous forme d'empreinte, pour limiter les abus, et n'est visible par personne.
- Les signalements sont conservés quand les questions sont réimportées.

## Vidéos du Casebook

72 questions du thème « Cas du Casebook 2025 » affichent, dans la correction, la vidéo officielle du cas avec un lecteur
minimal (Lecture/Pause, Stop). Les vidéos ne sont **pas copiées** : elles sont lues directement depuis le serveur de la
FIVB (`fivbacademy.com`), qui en reste propriétaire. La correspondance cas → vidéo est dans `src/js/core/videos.js`
(liens extraits du PDF du Casebook).

- Rien n'est téléchargé tant que l'utilisateur ne clique pas sur Lecture.
- Le lien est lu en https ; si le serveur FIVB ne répond pas, un bouton « Ouvrir la vidéo sur le site FIVB » s'affiche.
- Pour une diffusion large, demander l'accord de la CFA / FIVB est recommandé.

## Ajouter ou corriger des questions

1. Modifie `content/` : nouvelles questions à la **fin** de `manual.js` ou `true-false.js`, ou dans un générateur.
   L'identifiant d'une question dépend de sa position : ne pas insérer au milieu (le test « identifiants » le vérifie).
2. `npm test`, puis `npm run seed`, puis exécute `build/seed-questions.sql` dans Supabase.
   Les questions existantes sont mises à jour, pas dupliquées. Aucun redéploiement du site n'est nécessaire.
3. Après une correction volontaire d'énoncé : `node tests/fixtures/update-ids.mjs`.

## Sécurité, limites et données personnelles

- Mots de passe : stockés hachés (bcrypt), jamais affichés ; 10 essais erronés en 15 minutes bloquent l'adresse IP
  pendant 15 minutes. Choisis des mots de passe longs (10 caractères minimum imposés).
- Un mot de passe ou une adresse bloquée prend effet au prochain chargement de page de l'utilisateur.
- Plan gratuit Supabase : le projet est mis en pause après une semaine sans activité (relance depuis le tableau de bord).
- Modes public et mot de passe : aucune donnée personnelle des arbitres n'est stockée (seulement les administrateurs).
  Mode comptes : e-mail et nom des arbitres autorisés sont stockés dans Supabase. Désigner un responsable de traitement
  (CRA ou ligue), publier une politique de confidentialité et permettre la suppression sur demande.
