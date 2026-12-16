// Tout le contenu du site. Modifier ce fichier suffit pour mettre à jour les textes.
export const profile = {
  firstName: 'Ilian',
  lastName: 'Arichi',
  tagline: "J'automatise le trajet entre le code et la prod.",
  intro:
    "Alternant DevOps chez CA-GIP, dans l'équipe CI/CD, et étudiant en 3e année de Bachelor Ingénierie DevOps à l'ESGI.",
  github: 'https://github.com/ili2z78',
}

// Section Profil, un paragraphe par ligne
export const about = [
  "J'ai commencé par construire des applications web. Aujourd'hui, je travaille sur ce qui les amène en production.",
  "Chez CA-GIP, je suis dans l'équipe CI/CD : GitLab CI, Python et AWS. Mon passé de développeur m'aide à comprendre ceux qui utilisent ces pipelines.",
]

// Les sections du site, dans l'ordre : ce sont les jobs du pipeline
export const stages = [
  { id: 'profil', name: 'Profil' },
  { id: 'parcours', name: 'Parcours' },
  { id: 'stack', name: 'Compétences' },
  { id: 'projets', name: 'Projets' },
  { id: 'site', name: 'Ce site' },
  { id: 'contact', name: 'Contact' },
]

export const experiences = [
  {
    place: 'CA-GIP',
    city: 'Guyancourt',
    dates: 'Depuis oct. 2026',
    role: 'Alternance DevOps, équipe CI/CD',
    detail: 'Pipelines CI/CD sous GitLab, automatisation en Python, déploiements sur AWS et participation aux mises en production.',
    tech: ['GitLab CI', 'Python', 'AWS'],
    current: true,
  },
  {
    place: 'ESGI',
    city: 'Paris',
    dates: 'Depuis 2026',
    role: 'Bachelor Ingénierie DevOps, 3e année',
    detail: 'Formation en alternance : cloud, automatisation, CI/CD, administration systèmes et réseaux.',
    tech: [],
    current: true,
  },
  {
    place: 'Oliphant',
    city: 'Bures-sur-Yvette',
    dates: 'Avr. à juil. 2026',
    role: 'Stage en développement web et DevOps',
    detail: "Refonte de sites de clients, mise en place d'un pipeline CI/CD, déploiement sur Hostinger et suivi des mises en production. Participation à un projet confidentiel du dirigeant : dossier d'investissement et recherche d'investisseurs.",
    tech: ['JavaScript', 'React', 'Node', 'PHP', 'CI/CD'],
  },
  {
    place: 'Oliphant',
    city: 'Bures-sur-Yvette',
    dates: 'Avr. à juil. 2025',
    role: 'Stage en développement web',
    detail: 'Sites web pour des clients, traitement de tickets et premiers pas côté Ops : déploiement, mise en production et CI/CD.',
    tech: ['JavaScript', 'React', 'Node', 'PHP'],
  },
  {
    place: 'EFREI',
    city: 'Villejuif',
    dates: '2024 à 2026',
    role: 'Bachelor Développement Web et Applications, 2 années validées',
    detail: "Développement front-end et back-end, création d'applications web et mobiles, pratiques DevOps.",
    tech: ['Vue', 'Node', 'Express', 'MongoDB'],
  },
  {
    place: 'La Centrale',
    city: 'Paris',
    dates: 'Avr. à juil. 2024',
    role: 'Stage en développement front-end et back-end',
    detail: "Gestion d'incidents, refonte de pages, mise en production d'applications et maintenance d'outils utilisés en entreprise.",
    tech: [],
  },
  {
    place: 'Lycée de la Vallée de Chevreuse',
    city: 'Gif-sur-Yvette',
    dates: '2023',
    role: 'Bac général',
    detail: 'Spécialités Mathématiques, NSI et SES.',
    tech: [],
  },
  {
    place: 'Orange',
    city: 'Guyancourt',
    dates: 'Déc. 2019',
    role: "Stage d'observation de 3e",
    detail: "Une semaine à découvrir le matériel informatique et les métiers de la tech. C'est ce stage qui m'a donné envie de travailler dans l'informatique.",
    tech: [],
  },
]

// Anecdotes gagnées aux penaltys, une par section
export const bonuses = {
  profil: "Je joue au foot en club depuis 10 ans. Côté supporter : le Real Madrid et l'OM.",
  parcours: "Mon premier contact avec la tech : une semaine d'observation chez Orange, en 3e.",
  stack: 'Hors du terrain technique, je parle français, anglais et espagnol.',
  projets: 'Neon Labyrinth se joue aussi à deux, en écran partagé.',
  site: "L'assistant du site n'utilise aucune IA externe : ses réponses sont écrites à la main.",
  contact: 'Un terminal se cache sur ce site. Sa touche est juste sous Échap.',
}

// Avancement réel du portfolio : passed | running | pending
export const roadmap = [
  { name: 'Squelette', detail: 'Vue, Vite, Express', icon: 'layers', status: 'passed' },
  { name: 'Site animé', detail: 'Tailwind, GSAP', icon: 'spark', status: 'passed' },
  { name: 'Agent chatbot', detail: 'Fait maison, sans IA', icon: 'chat', status: 'passed' },
  { name: 'Terminal et penaltys', detail: 'Mini-jeux', icon: 'gamepad', status: 'passed' },
  { name: 'Conteneurs', detail: 'Docker, Compose', icon: 'box', status: 'pending' },
  { name: 'Mise en ligne', detail: 'VPS, Caddy, HTTPS', icon: 'globe', status: 'pending' },
  { name: 'CI/CD', detail: 'GitHub Actions', icon: 'loop', status: 'pending' },
  { name: 'Monitoring', detail: 'Uptime Kuma', icon: 'pulse', status: 'pending' },
]
