// Envoi des e-mails avec Resend (https://resend.com), par un simple appel HTTP.
// La clé et l'adresse de réception viennent du .env : elles ne sortent jamais d'ici.
const RESEND_URL = 'https://api.resend.com/emails'
const TIMEOUT = 10_000

const isConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO)

async function sendContact({ name, email, message }) {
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
      subject: `Portfolio : message de ${name}`,
      text: `${message}\n\n${name}\n${email}`, // texte brut : aucun HTML du visiteur
    }),
    signal: AbortSignal.timeout(TIMEOUT),
  })
  if (!res.ok) throw new Error(`Resend a répondu ${res.status} : ${await res.text()}`)
}

module.exports = { isConfigured, sendContact }
