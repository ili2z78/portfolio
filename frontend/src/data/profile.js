// Tout le contenu du site. Modifier ce fichier suffit pour mettre à jour les textes.
export const profile = {
  firstName: 'Ilian',
  lastName: 'Arichi',
  tagline: "J'automatise le trajet entre le code et la prod.",
  intro:
    "Alternant DevOps chez CA-GIP, dans l'équipe CI/CD, et étudiant en 3e année de Bachelor Ingénierie DevOps à l'ESGI.",
  github: 'https://github.com/ili2z78',
}

// Les sections du site, dans l'ordre : ce sont les jobs du pipeline
export const stages = [
  { id: 'profil', name: 'Profil' },
  { id: 'parcours', name: 'Parcours' },
  { id: 'stack', name: 'Stack' },
  { id: 'projet', name: 'Projet' },
  { id: 'contact', name: 'Contact' },
]

export const experiences = [
  { place: 'CA-GIP', role: 'Alternance DevOps, équipe CI/CD', tech: ['GitLab CI', 'Python', 'AWS'], current: true },
  { place: 'ESGI', role: 'Bachelor Ingénierie DevOps, 3e année', tech: [], current: true },
  { place: 'Oliphant', role: 'Stage', tech: ['JavaScript', 'React', 'Node', 'PHP', 'CI/CD'] },
  { place: 'La Centrale', role: 'Stage', tech: [] },
  { place: 'EFREI', role: '2 ans de développement web', tech: ['Vue', 'Node', 'Express', 'MongoDB'] },
]

export const stack = [
  { label: 'En alternance', items: ['GitLab CI', 'Python', 'AWS'] },
  { label: 'Côté web', items: ['JavaScript', 'Vue', 'React', 'Node', 'Express', 'PHP', 'MongoDB'] },
  { label: 'Prévu pour déployer ce site', items: ['Docker', 'Caddy', 'GitHub Actions', 'Uptime Kuma'] },
]

// Avancement réel du portfolio : passed | running | pending
export const roadmap = [
  { name: 'Squelette', detail: 'Vue, Vite, Express', status: 'passed' },
  { name: 'Site animé', detail: 'Tailwind, GSAP', status: 'running' },
  { name: 'Agent chatbot', detail: 'API Mistral', status: 'pending' },
  { name: 'Terminal et penaltys', detail: 'Mini-jeux', status: 'pending' },
  { name: 'Conteneurs', detail: 'Docker, Compose', status: 'pending' },
  { name: 'Mise en ligne', detail: 'VPS, Caddy, HTTPS', status: 'pending' },
  { name: 'CI/CD', detail: 'GitHub Actions', status: 'pending' },
  { name: 'Monitoring', detail: 'Uptime Kuma', status: 'pending' },
]
