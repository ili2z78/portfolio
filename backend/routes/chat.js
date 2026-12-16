const express = require('express')
const { rateLimit } = require('express-rate-limit')
const { respond, welcome, LANGUAGES } = require('../agent')
const { logUnanswered } = require('../agent/unanswered')

const MAX_LENGTH = 500 // caractères par message

const MINUTE = 60 * 1000
const DAY = 24 * 60 * MINUTE

// Compteurs en mémoire : remis à zéro si le serveur redémarre
const limiter = (options, error) =>
  rateLimit({ standardHeaders: 'draft-8', legacyHeaders: false, message: { error }, ...options })

const perMinute = limiter({ windowMs: MINUTE, limit: 20 }, 'Doucement ! Réessayez dans une minute.')
const perDay = limiter({ windowMs: DAY, limit: 200 }, 'Vous avez atteint la limite de messages du jour.')
const wholeSite = limiter(
  { windowMs: DAY, limit: 5000, keyGenerator: () => 'site' }, // même compteur pour tout le monde
  "L'assistant a beaucoup parlé aujourd'hui. Revenez demain !",
)

const toLanguage = (value) => (LANGUAGES.includes(value) ? value : 'fr')

function checkMessage(req, res, next) {
  const message = req.body?.message
  if (typeof message !== 'string' || !message.trim() || message.length > MAX_LENGTH) {
    return res.status(400).json({ error: `Message invalide (${MAX_LENGTH} caractères maximum).` })
  }
  next()
}

const router = express.Router()

// Message d'accueil et premières questions suggérées
router.get('/', (req, res) => res.json(welcome(toLanguage(req.query.lang))))

router.post('/', perMinute, checkMessage, perDay, wholeSite, async (req, res) => {
  const message = req.body.message.trim()
  const result = respond(message, toLanguage(req.body.lang))
  if (result.type !== 'answer') await logUnanswered(message, result)

  const { type, mood, lang, reply, suggestions } = result
  res.json({ type, mood, lang, reply, suggestions })
})

module.exports = router
