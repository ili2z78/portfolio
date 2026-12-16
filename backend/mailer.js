// Envoi des e-mails avec Resend (https://resend.com), par un simple appel HTTP.
// La clé et l'adresse de réception viennent du .env : elles ne sortent jamais d'ici.
const fs = require('node:fs')
const path = require('node:path')
const { contactMail, BANNER } = require('./mail-template')

const RESEND_URL = 'https://api.resend.com/emails'
const TIMEOUT = 10_000
// Jointe au mail, et non chargée depuis le site : elle s'affiche même s'il est hors ligne
const banner = fs.readFileSync(path.join(__dirname, 'assets', 'mail-entete.jpg')).toString('base64')

const isConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO)

async function sendContact({ name, email, message }) {
  const { subject, html, text } = contactMail({ name, email, message })
  const res = await fetch(RESEND_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      // Sans domaine à nous, Resend prête cette adresse d'envoi
      from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO],
      reply_to: email, // « Répondre » dans la boîte mail écrit au visiteur
      subject,
      html,
      text, // version de secours, pour les messageries sans HTML
      attachments: [{ filename: 'mail-entete.jpg', content: banner, content_type: 'image/jpeg', content_id: BANNER }],
    }),
    signal: AbortSignal.timeout(TIMEOUT),
  })
  if (!res.ok) throw new Error(`Resend a répondu ${res.status} : ${await res.text()}`)
}

module.exports = { isConfigured, sendContact }
