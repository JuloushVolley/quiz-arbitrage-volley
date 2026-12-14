# Quiz arbitrage volley

Quiz d'entraînement **non officiel** sur les Règles officielles FIVB 2025-2028, les Consignes CFA FFvolley 2026-2027
et le Casebook FIVB 2025 : 1172 questions, tirage sans répétition, correction détaillée avec références de règles,
vidéos du Casebook, signalement d'erreurs.

**Hébergement : GitHub Pages (le site) + Supabase (les questions et le contrôle d'accès).** Aucun autre service,
aucun envoi d'e-mail à configurer.

**Deux sites, une seule banque de questions :**

| Site | Adresse | Visuel | Administration |
|---|---|---|---|
| CRA | `https://<ton-site>/` | Bleu terrain / orange (d'origine) | `https://<ton-site>/admin.html`, codes admin CRA |
| CDA | `https://<ton-site>/cda/` | Vert gymnase / corail | `https://<ton-site>/cda/admin.html`, codes admin CDA |

Les questions sont communes. Tout le reste est cloisonné par **espace** (`cra` ou `cda`) : mode d'accès, mots de
passe, inscriptions et accès des arbitres, signalements, codes administrateur. La CDA ne voit rien de la CRA, et
inversement : un code admin CDA est refusé sur l'administration CRA, et un lien personnel CRA ne fonctionne pas
sur le site CDA (un arbitre peut avoir un accès dans chacun).

## Les 3 modes d'accès

Le mode se choisit dans la page **Administration** de chaque site et s'applique immédiatement, sans redéployer.
La CRA et la CDA choisissent chacune le leur.

| Mode | Qui accède ? | Bloquer quelqu'un |
|---|---|---|
| Public | Tout le monde | Impossible |
| Mot de passe | Qui connaît un mot de passe actif | Par groupe : un mot de passe par ligue ou club, désactivable |
| Sur inscription (validée par la CRA) | Qui a fait une demande sur le site et a été validé (ou ajouté par un admin) | Individuellement : « Refuser », « Désactiver » ou « Nouvelle clé » |

Le site publié sur GitHub Pages ne contient **aucune question** : elles sont servies par Supabase, qui applique les
règles d'accès côté serveur. Le dépôt GitHub peut donc être public.

## Architecture

```
├── content/                    Banque de questions — EXCLUE DE GIT (.gitignore), à sauvegarder à part
│   ├── questions/manual.js         QCM rédigés à la main
│   ├── questions/true-false.js     Affirmations vrai/faux
│   ├── questions/casebook.js       Mises en situation du Casebook FIVB 2025
│   ├── generators/*.js             Cas pratiques générés (rotations, scores, sanctions, gestes…)
│   ├── index.js                    buildBank() : assemble la banque avec des identifiants stables
│   └── validate.js                 Contrôles de cohérence
├── src/                        Le site (HTML/CSS/JS natifs, modules ES, aucune dépendance)
│   ├── index.html                  Le quiz
│   ├── admin.html                  Administration
│   ├── css/style.css
│   └── js/
│       ├── main.js                 Point d'entrée du quiz : lit le mode dans Supabase et démarre le bon accès
│       ├── admin.js                Page d'administration (connexion par code admin, mode, signalements, mots de passe, admins)
│       ├── admin/codes.js          Demandes d'inscription et arbitres ayant accès
│       ├── config.js               Généré au build (adresse et clé publique Supabase)
│       ├── core/                   Logique pure : engine.js (tirage, score), storage.js, categories.js, videos.js
│       ├── services/supabase.js    Appels du quiz à Supabase
│       ├── services/admin-api.js   Appels d'administration (le code admin accompagne chaque appel)
│       └── ui/                     Écrans : home, quiz, results, access, report (signalement), video (lecteur), dom
├── variants/cda/               Visuel du site CDA : theme.css (couleurs, typo, formes) et header.html (illustration)
├── supabase/schema.sql         Tables, fonctions et règles de sécurité (à exécuter dans Supabase)
├── scripts/                    build.mjs (les 2 sites), seed.mjs (import des questions), serve.mjs (serveur local)
│   └── lib/variants.mjs            Liste des sites : espace, sigle, titre, thème
├── tests/                      Tests automatiques (node:test, aucune dépendance)
├── .github/workflows/          ci.yml (tests + build) et deploy.yml (GitHub Pages)
├── .env.example                Modèle de configuration locale
└── .gitignore
```

Principes : la logique (`core/`) ne touche ni au DOM ni au réseau ; les écrans (`ui/`) ne savent pas d'où viennent les
questions ; les services concentrent les échanges avec Supabase. La sécurité ne repose jamais sur le navigateur :
aucune table n'est accessible directement (sauf la lecture des questions en mode public) ; tout passe par des
fonctions Supabase qui vérifient un mot de passe, un code d'accès ou un code administrateur, avec limitation des essais.

## Mise en place (une fois)

### 1. Supabase
1. Crée un projet sur supabase.com (région Europe).
2. *SQL Editor* → colle et exécute `supabase/schema.sql`. À relancer après chaque mise à jour du projet :
   le script ne supprime aucune donnée utile (il retire seulement l'ancien mode « comptes »).
3. **Premier code administrateur de chaque espace** : dans le *SQL Editor*, exécute
   `select public.create_admin_code('Ton Nom', 'cra');` puis `select public.create_admin_code('Nom du responsable CDA', 'cda');`.
   Le résultat affiche ton code `ADM-XXXX-XXXX-XXXX-XXXX` : **note-le immédiatement**, il est stocké chiffré et ne
   pourra plus être affiché. (Si tu le perds, relance la même commande pour en créer un autre.)
4. Sur ton ordinateur : `npm run seed`, puis exécute `build/seed-questions.sql` dans le *SQL Editor*.

### 2. GitHub
1. Crée un dépôt (public possible) et envoie ce dossier avec **git ou GitHub Desktop** (pour que `.gitignore` s'applique ;
   l'envoi par glisser-déposer sur github.com ignore `.gitignore` et publierait `content/`).
2. *Settings → Secrets and variables → Actions → Variables* : `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY`
   (*Project Settings → API* dans Supabase ; clé publique uniquement).
3. *Settings → Pages → Source : GitHub Actions*.
4. Chaque push sur `main` lance les tests puis publie le site.

### 3. Administration
Ouvre `https://<ton-site>/admin.html`, saisis ton code administrateur, choisis le mode, crée les codes d'accès ou les
mots de passe. La case « Rester connecté » garde la session sur l'appareil ; sinon, elle se ferme avec l'onglet.

## Version CDA

- Mise à jour d'une installation existante : relancer `supabase/schema.sql` dans le *SQL Editor*. Les données
  actuelles (mode, mots de passe, inscriptions, signalements, codes admin) deviennent celles de la CRA, rien n'est
  perdu, et le site CRA continue de fonctionner même avant le redéploiement.
- L'espace CDA démarre en mode « Sur inscription », sans aucun inscrit : personne n'y entre tant que la CDA n'a
  rien validé ou n'a pas changé de mode.
- Créer le premier code admin CDA (`select public.create_admin_code('Nom', 'cda');`) et le transmettre à la CDA
  avec l'adresse `https://<ton-site>/cda/admin.html`. Les codes admin suivants, la CDA les crée elle-même.
- Les deux sites sont sur le même domaine : le navigateur garde leurs données séparément (clés `vq-…` pour la CRA,
  `vq-cda-…` pour la CDA). Progression, clé d'accès et appareils ne se mélangent pas.
- Limite à connaître : les questions étant communes, si **l'un** des deux espaces est en mode public, la banque est
  lisible publiquement.
- Ajouter un autre espace (une 2e CDA…) : une ligne dans la table `spaces`, une entrée dans
  `scripts/lib/variants.mjs` et un dossier `variants/<nom>/`.

## Inscription validée par la CRA (ou la CDA)

1. Passe le mode d'accès sur « Sur inscription (validée par la CRA) ».
2. L'arbitre ouvre le site et remplit « Demander un accès » (nom, e-mail, case d'accord RGPD). Son navigateur garde
   une clé personnelle ; l'écran « Demande en attente » vérifie la validation toutes les 30 secondes.
3. **Administration → Demandes d'inscription** (actualisée chaque minute) : « Valider » ou « Refuser ».
4. Dès la validation, l'arbitre entre dans le quiz : tout de suite si sa page est ouverte, sinon à sa prochaine visite
   sur le même appareil. Aucun mail, aucun mot de passe.

Pour un autre appareil, l'arbitre utilise son **lien personnel** (`https://…/#VB-7K3M-Q9TX`), affiché sur l'écran
d'attente et copiable via « Mon lien personnel ». Un admin peut aussi le copier (« Copier son lien »).
Une adresse e-mail ne peut faire qu'une demande ; 5 demandes par heure maximum depuis une même connexion.

**Anti-partage : 2 appareils maximum par accès.** Chaque navigateur reçoit un identifiant aléatoire (stocké haché
côté serveur, sans information sur l'appareil). Les 2 premiers appareils sont enregistrés ; un 3e est refusé, même avec
le bon lien, et la tentative apparaît dans l'admin. « Réinitialiser les appareils » libère les places (changement de
téléphone) ; « Nouvelle clé » invalide l'ancien lien et libère aussi les places.

Facultatif : « Ajouter des arbitres moi-même » crée des accès validés d'office et ouvre ta messagerie avec le lien
prérempli (modèle personnalisable, export CSV).

## Codes administrateur

Chaque personne qui gère le quiz a son propre code, créé depuis **Administration → Codes administrateur** (affiché une
seule fois). Un code admin peut être désactivé ou supprimé par un autre administrateur, jamais par lui-même.

## Sécurité

- Codes admin et mots de passe : hachés (bcrypt), jamais affichés après création.
- 10 essais erronés en 15 minutes (mot de passe, code d'accès ou code admin) bloquent l'adresse IP pendant 15 minutes.
- Un code ou un mot de passe désactivé prend effet au prochain chargement de page de l'utilisateur.
- Plan gratuit Supabase : le projet est mis en pause après une semaine sans activité (relance depuis le tableau de bord).

## Signalements d'erreurs

Chaque question a un bouton « Signaler une erreur » (pendant le quiz et dans la correction). Les signalements
apparaissent dans **Administration → Signalements**, regroupés par question, avec la bonne réponse actuelle.
20 signalements par heure et par connexion au maximum ; l'adresse IP n'est conservée que sous forme d'empreinte.

## Vidéos du Casebook

72 questions du thème « Cas du Casebook 2025 » affichent, dans la correction, la vidéo officielle du cas avec un lecteur
minimal (Lecture/Pause, Stop). Les vidéos ne sont **pas copiées** : elles sont lues depuis le serveur de la FIVB
(`fivbacademy.com`), qui en reste propriétaire. Si la lecture échoue, un bouton « Ouvrir la vidéo sur le site FIVB »
s'affiche. Pour une diffusion large, demander l'accord de la CFA / FIVB est recommandé.

## Commandes

Prérequis : Node.js 20 ou plus. Aucune installation de paquet nécessaire.

| Commande | Effet |
|---|---|
| `npm test` | Lance les tests (ceux de la banque sont ignorés si `content/` est absent, comme sur GitHub) |
| `npm run build` | Construit le site dans `dist/` (lit `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY`, ou `.env`) |
| `npm run dev` | Build puis serveur local sur http://localhost:8080 (avec un fichier `.env`) |
| `npm run seed` | Génère `build/seed-questions.sql` à partir de `content/` |

## Ajouter ou corriger des questions

1. Modifie `content/` : nouvelles questions à la **fin** des fichiers de questions, ou dans un générateur.
   L'identifiant d'une question dépend de sa position : ne pas insérer au milieu (le test « identifiants » le vérifie).
2. `npm test`, puis `npm run seed`, puis exécute `build/seed-questions.sql` dans Supabase.
   Les questions existantes sont mises à jour, pas dupliquées. Aucun redéploiement du site n'est nécessaire.
3. Après une correction volontaire d'énoncé : `node tests/fixtures/update-ids.mjs`.

## Données personnelles

Seul le mode « Sur inscription » stocke des données d'arbitres : nom, e-mail, clé, date de demande et nombre d'accès,
uniquement pour gérer l'accès au quiz. Désigner un responsable de traitement (CRA ou ligue), informer les arbitres et
supprimer un code sur demande. Les résultats des quiz restent sur l'appareil de chaque utilisateur.
