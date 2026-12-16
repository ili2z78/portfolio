// « Répare le pipeline » : les étapes dans le bon ordre, et pourquoi elles sont là
export const steps = [
  { id: 'lint', name: 'lint', detail: 'Relit le style du code', why: 'Le lint passe en premier : il prend quelques secondes et évite de lancer la suite pour une faute de frappe.' },
  { id: 'test', name: 'test', detail: 'Lance les tests', why: 'Les tests viennent juste après le lint : inutile de construire un code qui ne marche pas.' },
  { id: 'build', name: 'build', detail: "Construit l'image Docker", why: 'Le build attend un code relu et testé, et il faut une image avant de pouvoir la scanner.' },
  { id: 'scan', name: 'scan', detail: 'Cherche les failles', why: "Le scan analyse l'image construite, avant qu'elle parte en production." },
  { id: 'deploy', name: 'deploy', detail: 'Met en production', why: 'On déploie en dernier, quand tout le reste est vert.' },
]
export const PENALTY = 5 // secondes ajoutées à chaque pipeline en échec
