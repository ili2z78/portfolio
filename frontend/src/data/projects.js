// Les projets. Ajouter une image ou une vidéo dans public/projets/ puis la citer ici.
//   video + image  grande carte avec vidéo (image = aperçu avant lecture)
//   terminal       grande carte avec la sortie d'un programme
//   icon           petite carte avec une icône (voir components/Icon.vue)
export const projects = [
  {
    name: 'Neon Labyrinth',
    context: 'Projet personnel',
    text: 'Un labyrinthe 3D généré par algorithme à chaque partie, avec trois personnages jouables et un mode deux joueurs en écran partagé.',
    tech: ['Three.js', 'JavaScript', 'Vite'],
    video: '/projets/labyrinthe.webm',
    image: '/projets/labyrinthe.webp',
    alt: 'Un robot avance dans un labyrinthe 3D aux murs éclairés de bleu',
    demo: '/demos/labyrinthe/index.html',
    demoNote: 'Se joue au clavier, sur ordinateur.',
    code: 'https://github.com/ili2z78/new-repo-3D-',
  },
  {
    name: 'repoaudit',
    context: 'ESGI, en groupe, 2026',
    text: "Un outil qui repère les dépôts GitHub sans CI, sans README, sans licence ou mal protégés. Ma part : la partie API GitHub et le workflow CI.",
    tech: ['Python', 'API GitHub', 'GitHub Actions', 'pytest'],
    terminal: [
      '$ python repoaudit.py github acme-demo-ilian',
      '5 dépôts : 5 audités, 0 exclus, 0 en erreur, 4 non conformes',
      '',
      '  repo-conforme (main) : conforme',
      '  repo-sans-readme (main) : no_readme',
      '  repo-sans-licence (main) : no_license',
      '  repo-sans-ci (main) : no_ci',
      '  repo-non-protege (main) : unprotected_default',
      '',
      'Code de sortie : 1',
    ],
    code: 'https://github.com/ili2z78/audit-hygiene-depots',
  },
  {
    name: 'Réparations après migration',
    context: 'ESGI, en groupe, 2026',
    text: "Remise en état d'un serveur Debian. J'ai réparé deux pannes (systemd et routage IP) et écrit une partie du pare-feu.",
    tech: ['Linux', 'Debian', 'nftables', 'systemd'],
    icon: 'server',
  },
  {
    name: 'Projet DevOps',
    context: 'EFREI, en groupe',
    text: 'Conteneurisation, pipelines CI/CD et notifications ChatOps envoyées sur Discord.',
    tech: ['Docker', 'CI/CD', 'ChatOps'],
    icon: 'loop',
  },
  {
    name: 'Réseau multi-sites',
    context: 'ESGI, en binôme, 2026',
    text: "Le réseau d'une entreprise répartie sur plusieurs sites, simulé et présenté en démo.",
    tech: ['Cisco', 'Packet Tracer'],
    icon: 'network',
  },
  {
    name: 'StockMyProducts',
    context: 'EFREI, en groupe',
    text: "Une API REST de gestion de stock. Je me suis occupé des mouvements de stock et de la mise en place du serveur.",
    tech: ['Node.js', 'Express', 'MongoDB'],
    icon: 'stock',
  },
  {
    name: 'MedSearch',
    context: 'Application web',
    text: 'Une application avec un front Vue 3, un back Express et une interface en français et en anglais.',
    tech: ['Vue 3', 'Vite', 'Express'],
    icon: 'search',
  },
  {
    name: 'Application Android',
    context: 'EFREI',
    text: 'Une application mobile avec connexion et inscription, dont les comptes sont gérés avec Room.',
    tech: ['Java', 'Android', 'Room'],
    icon: 'phone',
  },
]
