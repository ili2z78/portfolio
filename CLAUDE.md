# Portfolio DevOps — Ilian Arichi

## Qui je suis
- 3e année Bachelor Ingénierie DevOps à l'ESGI, alternant DevOps chez CA-GIP (équipe CI/CD : GitLab CI, Python, AWS)
- Avant : 2 ans de dev web à l'EFREI (Vue, Node/Express, MongoDB), stages chez Oliphant (JS, React, Node, PHP, CI/CD) et La Centrale
- GitHub : ili2z78

## Le projet
Portfolio perso très moderne et animé, déployé sur un vrai serveur, pour montrer mes compétences DevOps.
- Front : Vue 3 + Vite, Tailwind, GSAP
- Back : Node/Express
- Agent chatbot centré sur moi, fait maison et sans IA externe : intentions et réponses écrites à la main (FR/EN/ES), recherche tolérante aux fautes, limite de messages, log des questions sans réponse
- Jeux : terminal caché (touche ²) + mini-jeu de penaltys qui débloque les sections
- DevOps : Docker + docker-compose, VPS, Caddy (HTTPS), GitHub Actions (build → push → deploy), Uptime Kuma

## Étapes
1. Squelette front + back (fait : Vite Vue dans frontend/, Express + cors + dotenv installés dans backend/)
2. Site animé
3. Agent chatbot
4. Terminal + mini-jeu foot
5. Docker
6. VPS + domaine + HTTPS
7. CI/CD
8. Monitoring

## Façon de travailler
- On construit ensemble : explique chaque fichier avant de l'écrire, je veux tout comprendre
- Étapes courtes, une commande à la fois
- Windows + PowerShell
- Réponses en français, concises
- Jamais de clé API dans le code : tout dans .env, qui est ignoré par git
