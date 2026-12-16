// La composition : 11 titulaires en 4-3-3.
//   x  distance depuis notre but, de 0 à 100
//   y  position dans la largeur, de 0 à 100
export const lines = {
  attack: 'Attaque, DevOps',
  midfield: 'Milieu, web',
  defence: 'Défense, langages',
  keeper: 'Gardien, système',
}

export const players = [
  { name: 'GitLab CI', number: 9, line: 'attack', x: 88, y: 50, detail: 'Chez CA-GIP, je conçois et je maintiens des pipelines CI/CD.' },
  { name: 'AWS', number: 11, line: 'attack', x: 80, y: 17, detail: 'Les déploiements que je fais chez CA-GIP.' },
  { name: 'Docker', number: 7, line: 'attack', x: 80, y: 83, detail: "Conteneurisation d'un projet DevOps en groupe à l'EFREI." },
  { name: 'Vue', number: 10, line: 'midfield', x: 60, y: 50, detail: 'Le front de MedSearch, et celui de ce site.' },
  { name: 'React', number: 8, line: 'midfield', x: 53, y: 20, detail: 'Des sites de clients pendant mes deux stages chez Oliphant.' },
  { name: 'Node', number: 6, line: 'midfield', x: 53, y: 80, detail: "StockMyProducts, mes stages chez Oliphant et l'API de ce site." },
  { name: 'Python', number: 4, line: 'defence', x: 27, y: 37, detail: "L'automatisation chez CA-GIP, et repoaudit en groupe à l'ESGI." },
  { name: 'JavaScript', number: 5, line: 'defence', x: 27, y: 63, detail: 'Mes stages chez Oliphant et mon jeu Neon Labyrinth.' },
  { name: 'PHP', number: 3, line: 'defence', x: 32, y: 13, detail: 'Des sites de clients pendant mes deux stages chez Oliphant.' },
  { name: 'Java', number: 2, line: 'defence', x: 32, y: 87, detail: "Une application Android à l'EFREI : connexion et inscription avec Room." },
  { name: 'Linux', number: 1, line: 'keeper', x: 9, y: 50, detail: "Le dernier rempart : un serveur Debian réparé et une partie de son pare-feu nftables, en groupe à l'ESGI." },
]

export const bench = ['Express', 'MongoDB', 'SQL', 'Git', 'HTML', 'CSS', 'GitHub Actions', 'Packet Tracer']
export const warmingUp = ['Caddy', 'Uptime Kuma']

export const certification = {
  title: 'CCNA : Présentation des réseaux',
  issuer: 'Cisco Networking Academy, 2026',
  text: 'Module ITNv7. Mis en pratique avec DEV_Security, un réseau multi-sites sur Packet Tracer.',
  // Quand le badge Credly arrive : mettre l'image dans public/ et remplir ces deux lignes
  image: '', // ex. '/badge-ccna.png'
  link: '', // adresse publique du badge sur credly.com
}
