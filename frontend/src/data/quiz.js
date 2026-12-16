// Le quiz : 10 questions tirées au hasard. La bonne réponse est toujours la première, le jeu les mélange.
// Seulement ce qui se lit déjà sur le site, dans le CV public ou auprès de l'agent.
export const QUESTIONS = 10

export const questions = [
  { text: "Dans quelle équipe est-ce que je travaille chez CA-GIP ?", options: ['CI/CD', 'Réseau', 'Support', 'Sécurité'], why: "Je suis alternant DevOps dans l'équipe CI/CD : GitLab CI, Python et AWS." },
  { text: "Quelle formation est-ce que je suis à l'ESGI ?", options: ['Ingénierie DevOps', 'Cybersécurité', 'Intelligence artificielle', 'Jeux vidéo'], why: 'Je suis en 3e année de Bachelor Ingénierie DevOps, en alternance.' },
  { text: "Qu'est-ce que j'ai étudié avant, à l'EFREI ?", options: ['Le développement web', 'Le réseau', 'La data', 'Le design'], why: "Deux années de Bachelor Développement Web et Applications : Vue, Node, Express et MongoDB." },
  { text: "Combien de stages ai-je faits chez Oliphant ?", options: ['Deux', 'Un', 'Trois', 'Quatre'], why: "Un premier en 2025, en développement web, puis un second en 2026, en web et DevOps." },
  { text: "Quelle techno garde les buts dans ma compo en 4-3-3 ?", options: ['Linux', 'Docker', 'Python', 'JavaScript'], why: "Le dernier rempart, avec le numéro 1 : j'ai réparé un serveur Debian et écrit une partie de son pare-feu, en groupe." },
  { text: "Qui porte le numéro 9 dans mon équipe de technos ?", options: ['GitLab CI', 'Vue', 'AWS', 'PHP'], why: "L'avant-centre : chez CA-GIP, je conçois et je maintiens des pipelines CI/CD." },
  { text: "Avec quoi est affichée la 3D de Neon Labyrinth ?", options: ['Three.js', 'Unity', 'Godot', 'Unreal Engine'], why: 'Un jeu en JavaScript et Three.js, avec un labyrinthe différent à chaque partie.' },
  { text: "Comment joue-t-on à deux à Neon Labyrinth ?", options: ['En écran partagé', 'En ligne', 'Chacun son tour', 'On ne peut pas'], why: 'Le mode deux joueurs se joue sur le même ordinateur, en écran partagé.' },
  { text: "Dans quel langage est écrit repoaudit ?", options: ['Python', 'Go', 'Java', 'PHP'], why: "Un projet de groupe à l'ESGI, en Python. Ma part : l'API GitHub et le workflow CI." },
  { text: "Combien d'agences relie le réseau de DEV_Security ?", options: ['Quatre', 'Deux', 'Six', 'Dix'], why: 'Un siège à Paris et quatre agences, reliés par des VPN chiffrés. Un projet en binôme sur Packet Tracer.' },
  { text: "De qui vient mon module « Présentation des réseaux » ?", options: ['Cisco', 'Amazon', 'Microsoft', 'Google'], why: "Le module ITNv7 du CCNA, avec la Cisco Networking Academy, en 2026." },
  { text: "Sur quoi ai-je travaillé dans StockMyProducts ?", options: ['Les mouvements de stock et le serveur', 'Le paiement en ligne', "L'application mobile", 'Le logo'], why: "Une API REST de gestion de stock, faite en groupe à l'EFREI avec Express et MongoDB." },
  { text: "Quel outil a servi pour le pare-feu de mon projet Linux ?", options: ['nftables', 'pfSense', 'Cisco ASA', 'Windows Defender'], why: "Un projet à trois à l'ESGI. J'ai écrit la base du pare-feu et assemblé le fichier final." },
  { text: "Quelle méthode défend mon équipe dans « Le Match : V contre Agile » ?", options: ['Scrum', 'Le cycle en V', 'Waterfall', 'Aucune'], why: "Une soutenance en jeu de rôle, à trois : il fallait convaincre un dirigeant attaché au cycle en V." },
  { text: "Depuis combien de temps est-ce que je joue au foot en club ?", options: ['10 ans', '1 an', '3 ans', '5 ans'], why: "D'où le terrain, le ballon et les penaltys de ce site." },
  { text: "Quels clubs est-ce que je supporte ?", options: ["Le Real Madrid et l'OM", 'Le Barça et le PSG', "L'OL et Arsenal", 'Le Bayern et Lille'], why: "Un club en Espagne, un en France. L'agent du site peut vous en dire plus." },
  { text: "Quelles langues est-ce que je parle ?", options: ['Français, anglais, espagnol', 'Français, anglais, allemand', 'Français, italien, espagnol', 'Français et anglais'], why: "L'agent du site répond d'ailleurs dans ces trois langues." },
  { text: "Comment l'agent de ce site trouve-t-il ses réponses ?", options: ["Elles sont écrites à la main", 'Il interroge ChatGPT', 'Il cherche sur Google', 'Je réponds en direct'], why: "Aucune IA externe : il compare votre question à une liste de sujets, même avec des fautes de frappe." },
  { text: "Qu'est-ce qui vérifie le code de ce site à chaque push ?", options: ['GitHub Actions', 'Jenkins', 'CircleCI', 'Rien du tout'], why: 'Lint, tests, build et images Docker, puis un contrôle du site toutes les 6 heures.' },
]
