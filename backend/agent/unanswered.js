const fs = require('node:fs/promises')
const path = require('node:path')

// Une ligne JSON par question. Le dossier logs/ est ignoré par git.
const FILE = process.env.UNANSWERED_LOG || path.join(__dirname, '..', 'logs', 'questions-sans-reponse.jsonl')

// On n'enregistre ni l'IP ni rien qui identifie le visiteur
async function logUnanswered(question, { type, lang, score, suggestions }) {
  const entry = {
    date: new Date().toISOString(),
    question,
    lang,
    resultat: type === 'maybe' ? 'hésitation' : 'inconnu',
    score: Number(score.toFixed(2)),
    proposé: type === 'maybe' ? suggestions : undefined,
  }
  // Aussi dans les logs : en ligne, le disque gratuit est effacé à chaque mise en veille
  console.log('Sans réponse :', JSON.stringify(entry))
  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true })
    await fs.appendFile(FILE, `${JSON.stringify(entry)}\n`)
  } catch (error) {
    // Un problème de log ne doit jamais empêcher de répondre
    console.error('Log :', error.message)
  }
}

module.exports = { logUnanswered }
