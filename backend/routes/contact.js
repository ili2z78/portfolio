const express = require('express')
const { rateLimit } = require('express-rate-limit')
const mailer = require('../mailer')

// Mêmes limites dans components/ContactForm.vue
const LIMITS = { name: 80, email: 160, message: 2000 }
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/

const HOUR = 60 * 60 * 1000
const limiter = (options, error) =>
  rateLimit({ standardHeaders: 'draft-8', legacyHeaders: false, message: { error }, ...options })

const perHour = limiter({ windowMs: HOUR, limit: 5 }, 'Trop de messages envoyés. Réessayez dans une heure.')
// Le compte gratuit de Resend s'arrête à 100 e-mails par jour
const wholeSite = limiter(
  { windowMs: 24 * HOUR, limit: 80, keyGenerator: () => 'site' },
  'Le formulaire a atteint sa limite du jour. Réessayez demain.',
)

// Champ piège, invisible à l'écran : seul un robot le remplit.
// On lui répond comme si tout allait bien, pour qu'il n'insiste pas.
function trapBots(req, res, next) {
  if (req.body?.website) return res.json({ ok: true })
  next()
}

function checkForm(req, res, next) {
  const form = {}
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = req.body?.[field]
    if (typeof value !== 'string' || !value.trim() || value.length > max) {
      return res.status(400).json({ error: 'Vérifiez les trois champs du formulaire.' })
    }
    form[field] = value.trim()
  }
  form.name = form.name.replace(/\s+/g, ' ') // le nom va dans l'objet : une seule ligne
  if (!EMAIL.test(form.email)) return res.status(400).json({ error: 'Cette adresse e-mail semble incorrecte.' })
  req.form = form
  next()
}

const router = express.Router()

router.post('/', perHour, trapBots, checkForm, wholeSite, async (req, res) => {
  if (!mailer.isConfigured()) {
    console.error('Contact : RESEND_API_KEY ou CONTACT_TO manque dans le .env')
    return res.status(503).json({ error: "Le formulaire n'est pas encore branché. Réessayez plus tard." })
  }
  try {
    await mailer.sendContact(req.form)
  } catch (error) {
    console.error('Contact :', error.message) // le détail reste côté serveur
    return res.status(502).json({ error: "L'envoi a échoué. Réessayez dans un moment." })
  }
  res.json({ ok: true })
})

module.exports = router
