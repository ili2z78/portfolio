const { expressions, shortcuts, synonyms, smallWords, questionWords, genericWords } = require('./dictionary')
const { intents } = require('./intents')

// --- 1. Normaliser -------------------------------------------------------

function normalize(text) {
  let result = text
    .toLowerCase()
    .normalize('NFD') // sépare les lettres de leurs accents...
    .replace(/\p{M}/gu, '') // ...puis enlève les accents
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
  for (const [pattern, replacement] of expressions) result = result.replace(pattern, replacement)
  return result.replace(/\s+/g, ' ').trim()
}

const tokenize = (text) =>
  normalize(text)
    .split(' ')
    .filter(Boolean)
    .map((word) => (Object.hasOwn(shortcuts, word) ? shortcuts[word] : word))

// --- 2. Corriger les fautes ----------------------------------------------

// Distance de Levenshtein : nombre de lettres à ajouter, enlever ou remplacer
// pour passer d'un mot à l'autre. Deux lettres voisines inversées comptent pour 1.
function distance(a, b) {
  const grid = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 0; j <= b.length; j++) grid[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      grid[i][j] = Math.min(grid[i - 1][j] + 1, grid[i][j - 1] + 1, grid[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        grid[i][j] = Math.min(grid[i][j], grid[i - 2][j - 2] + 1)
      }
    }
  }
  return grid[a.length][b.length]
}

// Plus le mot est long, plus on tolère de fautes
const allowedErrors = (length) => (length <= 3 ? 0 : length <= 6 ? 1 : length <= 9 ? 2 : 3)

// --- 3. Synonymes ---------------------------------------------------------

const mainWord = new Map() // "boulot" -> "travail"
for (const [main, list] of Object.entries(synonyms)) {
  mainWord.set(main, main)
  for (const word of list) if (!mainWord.has(word)) mainWord.set(word, main)
}
const toMain = (word) => mainWord.get(word) ?? word

// Chaque formulation devient un ensemble de mots principaux.
// Les libellés des boutons sont aussi des formulations.
const phrases = intents.flatMap((intent) =>
  [...Object.values(intent.label ?? {}), ...Object.values(intent.phrases).flat()].map((text) => ({
    id: intent.id,
    text: tokenize(text).join(' '),
    words: new Set(tokenize(text).map(toMain)),
  })),
)

const vocabulary = new Set([
  ...mainWord.keys(),
  ...smallWords,
  ...questionWords,
  ...genericWords,
  ...phrases.flatMap((phrase) => phrase.text.split(' ')),
])

// Retrouve le mot connu le plus proche. sure = 1 si exact, un peu moins si corrigé
function recognize(word) {
  if (vocabulary.has(word)) return { word, main: toMain(word), sure: 1 }
  // Singulier ou pluriel d'un mot connu : ce n'est pas une faute
  const other = word.endsWith('s') ? word.slice(0, -1) : `${word}s`
  if (word.length > 3 && vocabulary.has(other)) return { word: other, main: toMain(other), sure: 1 }

  const max = allowedErrors(word.length)
  let best = null
  for (const candidate of vocabulary) {
    if (candidate.length < 4 || Math.abs(candidate.length - word.length) > max) continue
    const errors = distance(word, candidate)
    if (errors > Math.min(max, allowedErrors(candidate.length))) continue
    // Une initiale différente est suspecte : acceptée seulement si c'est la seule faute
    const sameStart = candidate[0] === word[0]
    if (!sameStart && errors > 1) continue
    const rank = errors + (sameStart ? 0 : 0.5)
    if (!best || rank < best.rank) best = { candidate, errors, rank }
  }
  if (!best) return { word, main: null, sure: 0 }
  return { word: best.candidate, main: toMain(best.candidate), sure: 1 - (0.5 * best.errors) / word.length }
}

// --- 4. Peser les mots ----------------------------------------------------

const intentsByWord = new Map()
for (const { id, words } of phrases) {
  for (const word of words) intentsByWord.set(word, (intentsByWord.get(word) ?? new Set()).add(id))
}

function weight(word) {
  if (word === null) return 1 // mot inconnu : il fait baisser la note
  if (questionWords.has(word)) return 0.35
  if (smallWords.has(word)) return 0.1
  if (genericWords.has(word)) return 0.4
  // Un mot présent dans un seul sujet pèse plus qu'un mot présent partout
  const spread = intentsByWord.get(word)?.size ?? 1
  return 1.5 - 0.7 * (Math.log(spread) / Math.log(intents.length))
}

// --- 5. Noter chaque sujet ------------------------------------------------

const EXTRA = 0.4 // pénalité des mots en trop dans le message
const MISSING = 0.6 // pénalité des mots manquants par rapport à la formulation
const MIN_EVIDENCE = 0.4 // sous ce poids commun, on ne conclut rien

function match(text) {
  const tokens = tokenize(text).map(recognize)
  const known = new Map() // mot principal -> certitude
  let unknown = 0
  for (const { main, sure } of tokens) {
    if (main === null) unknown += weight(null)
    // « vote » corrigé en « votre » : on n'en tire rien, mais le doute compte
    else if (sure < 1 && smallWords.has(main)) unknown += weight(null) / 2
    else known.set(main, Math.max(known.get(main) ?? 0, sure))
  }
  const sentence = tokens.map((token) => token.word).join(' ')

  const scores = new Map()
  for (const phrase of phrases) {
    let common = 0
    let extra = unknown
    let missing = 0
    for (const [word, sure] of known) {
      if (phrase.words.has(word)) common += weight(word) * sure
      else extra += weight(word)
    }
    for (const word of phrase.words) if (!known.has(word)) missing += weight(word)

    let score = common / (common + EXTRA * extra + MISSING * missing || 1)
    if (common < MIN_EVIDENCE) score = 0
    // Phrase identique : un petit plus pour départager les égalités
    if (sentence && phrase.text === sentence) score = 1.1
    if (score > (scores.get(phrase.id) ?? 0)) scores.set(phrase.id, score)
  }

  const ranking = [...scores].map(([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score)
  return { tokens, ranking }
}

module.exports = { match, normalize, tokenize, distance }
