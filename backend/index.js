// Charge les variables du fichier .env dans process.env
require('dotenv').config({ quiet: true })

const express = require('express')
const cors = require('cors')
const chatRouter = require('./routes/chat')
const contactRouter = require('./routes/contact')

const app = express()
const PORT = process.env.PORT || 3000

// Nombre de proxys devant nous, pour que req.ip soit la vraie IP du visiteur.
// En local : 1 (Caddy). En ligne : la valeur conseillée par le log ci-dessous.
const TRUST_PROXY = Number(process.env.TRUST_PROXY) || 1
app.set('trust proxy', TRUST_PROXY)

// Au premier appel passé par un proxy : combien d'adresses ? (leur nombre, jamais les IP)
let counted = false
app.use((req, res, next) => {
  const chain = req.headers['x-forwarded-for']
  if (chain && !counted) {
    counted = true
    console.log(`Proxys : ${chain.split(',').length} adresse(s) reçue(s), TRUST_PROXY vaut ${TRUST_PROXY}`)
  }
  next()
})

// N'autorise que notre front à appeler l'API depuis un navigateur.
// FRONTEND_URL accepte plusieurs adresses, séparées par des virgules.
const origins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((url) => url.trim().replace(/\/+$/, ''))
app.use(cors({ origin: origins, maxAge: 86400 }))
// Lit le JSON envoyé dans le corps des requêtes
app.use(express.json({ limit: '20kb' }))

// Route de santé : utilisée par Docker, Render et le monitoring
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()) })
})

app.use('/api/chat', chatRouter)
app.use('/api/contact', contactRouter)

// Dernier filet : une erreur renvoie du JSON, sans détail technique
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  const status = error.status || 500
  if (status >= 500) console.error(error)
  res.status(status).json({ error: status < 500 ? 'Requête invalide.' : 'Erreur du serveur.' })
})

app.listen(PORT, (error) => {
  if (error) throw error
  console.log(`API prête sur http://localhost:${PORT}`)
})
