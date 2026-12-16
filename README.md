# Portfolio d'Ilian Arichi

[![CI](https://github.com/ili2z78/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/ili2z78/portfolio/actions/workflows/ci.yml)

Portfolio d'un alternant DevOps : un pipeline CI/CD dessiné comme un terrain de foot de nuit. Un ballon suit la ligne au fil de la page, chaque section est un job, et il finit au but.

**Voir le site : https://portfolio-ilian-jp46.onrender.com**

L'API est sur une offre gratuite qui s'endort après 15 minutes sans visite : la première réponse du chat peut prendre environ une minute.

## Stack

| Partie | Outils |
|---|---|
| Front | Vue 3, Vite, Tailwind CSS, GSAP |
| Back | Node.js, Express |
| Conteneurs | Docker, Docker Compose, Caddy |
| Hébergement | Render (site statique et API en conteneur) |
| CI | GitHub Actions : lint, tests, build du front et des images Docker |
| Monitoring | GitHub Actions, toutes les 6 heures |

## Architecture

En ligne, le front et l'API sont deux services Render séparés, décrits dans [`render.yaml`](render.yaml) :

```mermaid
flowchart LR
    V[Navigateur] -->|HTTPS| F[Site statique<br>Vue construit par Vite]
    V -->|HTTPS, /api| B[API Express<br>conteneur Docker]
    B -->|formulaire de contact| R[Resend]
```

En local, Docker Compose lance trois conteneurs. Caddy est la seule porte d'entrée :

```mermaid
flowchart LR
    V[Navigateur] -->|localhost:80| C[Caddy<br>reverse proxy]
    C -->|/api/*| B[back<br>Express]
    C -->|le reste| F[front<br>Caddy et fichiers statiques]
```

## Lancer en local

Il faut Docker.

```sh
git clone https://github.com/ili2z78/portfolio.git
cd portfolio
cp backend/.env.example backend/.env
docker compose up --build -d
```

Le site est sur http://localhost. Pour l'arrêter : `docker compose down`.

Le formulaire de contact a besoin de `RESEND_API_KEY` et `CONTACT_TO` dans `backend/.env`. Tout le reste fonctionne sans.

Sans Docker, avec Node.js 26, dans deux terminaux :

```sh
npm ci --prefix backend && npm run dev --prefix backend     # API sur le port 3000
npm ci --prefix frontend && npm run dev --prefix frontend   # site sur le port 5173
```

Vérifications : `npm test` et `npm run lint`, avec `--prefix backend` ou `--prefix frontend`.

## Fonctionnalités

- **Agent de discussion** : répond aux questions sur mon parcours en français, en anglais et en espagnol. Il n'utilise aucune IA externe : les sujets et les réponses sont écrits à la main, et la recherche tolère les fautes de frappe (distance de Levenshtein).
- **Penaltys** : une vraie séance contre un robot, cinq tirs chacun puis mort subite. On vise en glissant, et on choisit où plonger.
- **Mini-match** : un contre un vu de dessus, 60 secondes, au clavier ou au joystick tactile.
- **Quiz** : dix questions tirées au hasard sur mon parcours, avec une explication après chaque réponse.
- **Répare le pipeline** : remettre les étapes d'une CI dans l'ordre, contre la montre.
- **Accessibilité** : les jeux se jouent au clavier et les animations s'effacent avec `prefers-reduced-motion`.

## Sécurité

- **Limites de requêtes** par adresse IP et pour tout le site, sur le chat et sur le formulaire.
- **CORS** : seules les adresses du site peuvent appeler l'API depuis un navigateur.
- **Champ piège** (honeypot) dans le formulaire contre les robots.
- **Secrets** en variables d'environnement, jamais dans le dépôt ni dans les images Docker.
- Les messages des visiteurs sont échappés avant d'entrer dans l'e-mail, et leur taille est limitée.
- Le conteneur de l'API tourne avec un utilisateur sans droits d'administration.

## Monitoring

[Un workflow planifié](.github/workflows/monitoring.yml) appelle le site et `/api/health` toutes les 6 heures. S'ils ne répondent pas, il échoue et GitHub envoie un mail. GitHub coupe les workflows planifiés après 60 jours sans activité sur le dépôt : il faut alors le réactiver dans l'onglet Actions.
