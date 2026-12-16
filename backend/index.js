// Charge les variables du fichier .env dans process.env
require('dotenv').config({ quiet: true })

const express = require('express')
const cors = require('cors')
const chatRouter = require('./routes/chat')
const contactRouter = require('./routes/contact')

const app = express()
const PORT = process.env.PORT || 3000

// Un seul proxy devant nous (Caddy) : req.ip donne la vraie IP du visiteur
app.set('trust proxy', 1)

// N'autorise que notre front à appeler l'API depuis un navigateur
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
// Lit le JSON envoyé dans le corps des requêtes
app.use(express.json({ limit: '20kb' }))

// Route de santé : servira à Docker et à Uptime Kuma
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
