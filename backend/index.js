// Charge les variables du fichier .env dans process.env
require('dotenv').config({ quiet: true })

const express = require('express')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 3000

// N'autorise que notre front à appeler l'API depuis un navigateur
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
// Lit le JSON envoyé dans le corps des requêtes
app.use(express.json())

// Route de santé : servira à Docker et à Uptime Kuma
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()) })
})

app.listen(PORT, (error) => {
  if (error) throw error
  console.log(`API prête sur http://localhost:${PORT}`)
})
