# Portfolio DevOps — Ilian Arichi

## Qui je suis
- 3e année Bachelor Ingénierie DevOps à l'ESGI, alternant DevOps chez CA-GIP (équipe CI/CD : GitLab CI, Python, AWS)
- Avant : 2 ans de dev web à l'EFREI (Vue, Node/Express, MongoDB), stages chez Oliphant (JS, React, Node, PHP, CI/CD) et La Centrale
- GitHub : ili2z78

## Le projet
Portfolio perso très moderne et animé, déployé en ligne, pour montrer mes compétences DevOps.
- Front : Vue 3 + Vite, Tailwind, GSAP
- Back : Node/Express
- Agent chatbot centré sur moi, fait maison et sans IA externe : intentions et réponses écrites à la main (FR/EN/ES), recherche tolérante aux fautes, limite de messages, log des questions sans réponse
- Jeux : terminal caché (touche ²) + mini-jeu de penaltys qui débloque les sections
- DevOps : Docker + docker-compose, Caddy en local, Render gratuit en ligne, GitHub Actions, Uptime Kuma

## Étapes
1. Squelette front + back : fait
2. Site animé : fait
3. Agent chatbot : fait
4. Terminal + mini-jeu foot : fait
5. Docker : fait
6. Mise en ligne gratuite (Render + ilian.is-a.dev) : en cours
7. CI/CD
8. Monitoring

## État actuel (16 décembre 2026)
Étapes 1 à 5 finies et testées (36 tests du back, parcours du site dans Chrome sur ordinateur et mobile). Mail de contact reçu pour de vrai avec le premier modèle ; le nouveau modèle HTML a été envoyé, à valider dans Gmail.

Dépôt public : https://github.com/ili2z78/portfolio, branche `main`. Le site n'est pas encore en ligne : `portfolio-ilian.onrender.com` et `portfolio-ilian-api.onrender.com` répondaient 404.

### Git
- Auteur des commits : adresse GitHub noreply (réglée dans ce dépôt). Historique réécrit avant le premier push : sans e-mail, ancien CV ni prénoms
- Sauvegarde de l'ancien historique : `portfolio-ancien-historique.bundle`, dans le dossier parent. Ne jamais la publier
- Ce fichier est public : tout ce qui est privé va dans `CLAUDE.local.md`
- Commiter seulement quand je le demande. `.vscode/` est ignoré

Lancer : `npm run dev --prefix backend` (port 3000) et `npm run dev --prefix frontend` (port 5173, proxy `/api`). Tests : `npm test` dans `backend/`.

### Front (`frontend/src/`)
- Concept : un pipeline CI/CD dessiné comme un terrain de foot de nuit. Un ballon suit la ligne au scroll, chaque section est un job, il finit au but
- Sections : Profil, Parcours, Compétences, Projets, Ce site, Contact
- Contenu à modifier : `data/profile.js` (parcours, avancement), `data/projects.js` (cartes), `data/skills.js` (compo 4-3-3, certification)
- `PipelineLine.vue` : ligne et ballon ; `StageSection.vue` : arrivée des sections ; `FormationBoard.vue` : compo ; `ChatWidget.vue` et `Avatar.vue` : chat et avatar à 6 expressions
- `ProjectScreen.vue` : écran à onglets des grandes cartes (sorties réelles ou image). Grandes cartes : Neon Labyrinth, repoaudit, DEV_Security, projet Linux, Agilité (`wide`, captures dans `public/projets/agilite/`)
- GitHub : « Voir le code » sur les cartes qui ont un dépôt, « Voir mon GitHub » dans Contact, nulle part ailleurs sauf si on le demande au chat
- Jeux : `useGames.js` (état partagé), `ModalPanel.vue` (fenêtre commune), `PenaltyGame.vue`, `TerminalWindow.vue`, commandes dans `data/commands.js`. Chaque but débloque une section et une anecdote (`bonuses` dans `profile.js`), mais tout le site reste lisible sans jouer
- `ContactForm.vue` : formulaire et confirmation animée
- Démo jouable du labyrinthe dans `public/demos/labyrinthe/`, vidéo dans `public/projets/`

### Design
- Fond vert nuit, orange = en cours, vert clair = passé. Polices Archivo et JetBrains Mono hébergées avec le site
- Tout est arrondi : pilules, cartes, formes organiques. Pas d'angles droits
- Pas de loader qui tourne : les étapes à venir sont fixes et grisées
- `prefers-reduced-motion` respecté partout

### Agent maison (`backend/agent/`)
- Aucune IA externe (Mistral abandonné)
- `intents.js` : sujets, formulations et réponses FR/EN/ES ; `dictionary.js` : SMS et synonymes ; `matcher.js` : normalisation, Levenshtein, score ; `index.js` : langue, décision, humeur de l'avatar
- `next` dans chaque sujet : questions proposées après la réponse. Le front retire celles déjà posées et en montre 3
- `fiche.md` : source de référence sur moi, non lue par le code. À tenir à jour avec `intents.js`
- Questions sans réponse : `backend/logs/questions-sans-reponse.jsonl` et sortie du serveur, sans IP, ignoré par git
- Limites (`routes/chat.js`) : 20 messages par minute et 200 par jour par IP, 5 000 par jour pour le site, 500 caractères. Compteurs en mémoire
- `trust proxy` réglable avec `TRUST_PROXY` (voir « En ligne »)

### Contact (`backend/routes/contact.js`, `backend/mailer.js`)
- Envoi par Resend, `reply_to` vers le visiteur. `mail-template.js` : objet, HTML (tableaux, styles en ligne, texte du visiteur échappé) et version texte. `assets/mail-entete.jpg` : bandeau joint au mail (`cid:`), car Gmail n'affiche pas le SVG. `.env` : `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` (facultatif)
- Sans domaine vérifié, Resend n'envoie qu'à l'adresse du compte
- Limites : 5 envois par heure et par IP, 80 par jour pour le site, champ piège `website`, longueurs max (les mêmes dans `ContactForm.vue`)

### Docker
- Lancer : `docker compose up --build -d`, puis http://localhost. Arrêter : `docker compose down` (ne pas ajouter `-v`, qui efface les logs)
- Trois services : `caddy` (porte d'entrée, seul port publié : 80), `front` (Caddy + fichiers construits), `back` (Node, utilisateur `node`)
- `caddy/Caddyfile` : `/api/*` vers `back:3000`, le reste vers `front:80`. `frontend/Caddyfile` : fichiers statiques et cache
- `.env` lu au démarrage avec `env_file`, exclu des images par `.dockerignore`
- Questions sans réponse dans le volume `logs`
- Si le build du front échoue avec « Cannot find native binding » : téléchargement raté gardé en cache, relancer avec `docker compose build --no-cache front`

### En ligne (`render.yaml`)
- 100 % gratuit, sans carte : front en site statique, back en Docker `plan: free`. docker-compose et Caddy servent seulement en local
- `frontend/src/api.js` : adresse du back (`VITE_API_URL`, vide en local) et réveil du back à l'ouverture de la page. Le chat affiche « L'agent se réveille… » après 2,5 s
- `FRONTEND_URL` : adresses autorisées par le CORS, séparées par des virgules
- `TRUST_PROXY` : 1 par défaut. Au premier appel, le back écrit dans ses logs le nombre d'adresses reçues : c'est la valeur à mettre
- Le back s'endort après 15 min : compteurs et disque repartent de zéro. Questions sans réponse : les lire dans les logs Render

### Choix pris
- L'agent parle de moi à la 3e personne, ne donne jamais mon e-mail, la durée du contrat ni la suite de l'alternance
- Projet confidentiel Oliphant : seulement la phrase du CV
- Aucun prénom de camarade sur le site, dans l'agent ni sur les captures
- Le CV public ne contient pas mon e-mail
- Ne rien inventer : seulement ce qui est dans le CV, la fiche ou ce que j'ai dit. Pour un projet de groupe, toujours le préciser, et ne décrire ma part que si je l'ai donnée
- Certification : « CCNA : Présentation des réseaux » (module ITNv7, pas l'examen complet)
- Pas de chiffres animés. Mode clair en dernier

## Reste à faire
1. **Render** : compte avec GitHub, offre Hobby, New > Blueprint, dépôt `portfolio`. Si une carte bancaire est demandée, s'arrêter
   - `RESEND_API_KEY` et `CONTACT_TO` : copiés depuis `backend/.env`
   - `FRONTEND_URL` : `https://portfolio-ilian.onrender.com,https://ilian.is-a.dev`
   - `VITE_API_URL` : `https://portfolio-ilian-api.onrender.com`
   - Vérifier que l'API est en Free. Si un nom était pris, corriger les adresses et redéployer les deux services
2. **`TRUST_PROXY`** : dans les logs de l'API, lire `Proxys : N adresse(s)`. Si N n'est pas 1, mettre N dans `render.yaml`. Sinon tous les visiteurs risquent de partager la même limite de messages
3. **Tester en ligne** : réveil du back, chat, formulaire, jeux
4. **ilian.is-a.dev** : nom libre le 16 décembre. Ajouter le domaine dans Render (site statique), puis pull request avec `domains/ilian.json` : `owner.username` et un `CNAME` vers le site statique, sans mon e-mail. Leur règlement interdit les demandes générées par IA : je l'écris moi-même
5. **Textes** une fois en ligne : « Mise en ligne » en `passed` dans `profile.js`, réponses « site » dans `intents.js`, `fiche.md`
6. **CI/CD** avec GitHub Actions (tests, build), puis déploiement seulement si la CI est verte (`autoDeployTrigger: checksPass` dans `render.yaml`)
7. **Monitoring** avec Uptime Kuma : il lui faut une machine allumée, trouver une solution gratuite

Plus tard : bouton FR / EN, activité GitHub, bandeau « statut live » après la mise en ligne, mode clair.

En attente de ma part : voir `CLAUDE.local.md` (privé, ignoré par git).

## Façon de travailler
- On construit ensemble : explique chaque fichier avant de l'écrire, je veux tout comprendre
- Étapes courtes, une commande à la fois
- Windows + PowerShell
- Réponses en français, concises
- Jamais de clé API dans le code : tout dans .env, qui est ignoré par git
