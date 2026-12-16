const { match, normalize, tokenize } = require('./matcher')
const { intents } = require('./intents')
const { languageWords } = require('./dictionary')

// Les réglages de la décision
const SURE = 0.7 // à partir de cette note : il répond
const MAYBE = 0.42 // entre les deux : "Vous vouliez dire… ?"
const NO_BUTTON = 0.55 // note suffisante pour un sujet sans bouton (hors sujet…)
const LEAD = 0.06 // avance minimale sur le 2e sujet pour être sûr

const byId = new Map(intents.map((intent) => [intent.id, intent]))
const STARTERS = ['ilian', 'cagip', 'projets', 'competences', 'foot', 'contact']
const FALLBACKS = ['parcours', 'projets', 'competences']

const texts = {
  fr: {
    welcome: 'Salut ! Je connais bien Ilian : son parcours, ses projets, le foot… Posez votre question ou choisissez-en une.',
    maybe: 'Vous vouliez dire… ?',
    maybeInformal: 'Tu voulais dire… ?',
    unknown: "Je ne sais pas répondre à ça. Essayez plutôt l'une de ces questions :",
    unknownInformal: "Je ne sais pas répondre à ça. Essaie plutôt l'une de ces questions :",
  },
  en: {
    welcome: 'Hi! I know Ilian well: his background, his projects, football… Ask a question or pick one.',
    maybe: 'Did you mean…?',
    unknown: "I don't know how to answer that. Try one of these questions:",
  },
  es: {
    welcome: '¡Hola! Conozco bien a Ilian: su trayectoria, sus proyectos, el fútbol… Haga una pregunta o elija una.',
    maybe: '¿Quería decir…?',
    unknown: 'No sé responder a eso. Pruebe con una de estas preguntas:',
  },
}

// Expression de l'avatar, selon le sujet ou à défaut le type de réponse
const moods = { horssujet: 'offside', secret: 'wink', foot: 'excited', salut: 'excited', contrat: 'unsure', autretechno: 'unsure' }

const LANGUAGES = Object.keys(texts)
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const labels = (ids, lang) => ids.map((id) => byId.get(id).label?.[lang]).filter(Boolean)

// Compte les mots typiques de chaque langue. previous = langue du message d'avant
function detectLanguage(message, tokens, previous) {
  const scores = { fr: 0, en: 0, es: 0 }
  tokenize(message).forEach((word, i) => {
    // Le mot tel quel, sinon sa version corrigée
    const exact = LANGUAGES.filter((lang) => languageWords[lang].has(word))
    const langs = exact.length ? exact : LANGUAGES.filter((lang) => languageWords[lang].has(tokens[i].word))
    for (const lang of langs) scores[lang] += 1 / langs.length
  })
  const best = Math.max(...Object.values(scores))

  if (best === 0) {
    // Rien de reconnu dans une vraie phrase : sans doute une autre langue
    const unknown = tokens.filter((token) => token.main === null).length
    if (tokens.length === 0 || (tokens.length > 1 && unknown / tokens.length >= 0.5)) return 'en'
    return previous
  }
  if (scores[previous] === best) return previous
  return LANGUAGES.find((lang) => scores[lang] === best)
}

// Sur le message d'origine : le « t » de « a-t-il » n'est pas un tutoiement
const isInformal = (message) => normalize(message).split(' ').some((word) => ['tu', 'te', 'toi', 'ton', 'tes'].includes(word))

function welcome(lang) {
  return { type: 'welcome', mood: 'happy', lang, reply: texts[lang].welcome, suggestions: labels(STARTERS, lang) }
}

function respond(message, previous = 'fr') {
  const { tokens, ranking } = match(message)
  const lang = detectLanguage(message, tokens, previous)
  const informal = lang === 'fr' && isInformal(message)
  const [first, second] = ranking
  const score = first?.score ?? 0
  const needed = first && !byId.get(first.id).label ? NO_BUTTON : SURE

  if (first && score >= needed && score - (second?.score ?? 0) >= LEAD) {
    const suggestions = ['horssujet', 'salut'].includes(first.id) ? labels(FALLBACKS, lang) : []
    return { type: 'answer', mood: moods[first.id] ?? 'happy', intent: first.id, score, lang, reply: pick(byId.get(first.id).answers[lang]), suggestions }
  }

  const close = ranking.filter((entry) => entry.score >= MAYBE && byId.get(entry.id).label).slice(0, 3)
  if (close.length) {
    const reply = informal ? texts.fr.maybeInformal : texts[lang].maybe
    return { type: 'maybe', mood: 'thinking', score, lang, reply, suggestions: labels(close.map((entry) => entry.id), lang) }
  }

  const reply = informal ? texts.fr.unknownInformal : texts[lang].unknown
  return { type: 'unknown', mood: 'unsure', score, lang, reply, suggestions: labels(FALLBACKS, lang) }
}

module.exports = { respond, welcome, LANGUAGES }
