// Le mail reçu quand un visiteur remplit le formulaire : objet, HTML et texte de secours.
// Les messageries ne lisent pas le CSS moderne : mise en page en tableaux, styles en ligne.
const BANNER = 'entete-portfolio' // identifiant de l'image jointe (voir mailer.js)

// Mêmes couleurs que frontend/src/style.css
const color = { pitch: '#0b1e17', turf: '#0f271d', leaf: '#17382b', chalk: '#eff4ea', mist: '#a3b8ab', seam: '#2b4538', run: '#ffb52e' }
const font = "font-family:Archivo,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"

// Le texte du visiteur ne doit jamais devenir du HTML
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (text) => text.replace(/[&<>"']/g, (char) => entities[char])

// Le serveur peut être réglé sur un autre fuseau : on impose celui de Paris
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Paris' })

const row = (label, value) => `
                <tr>
                  <td style="${font}padding:0 0 14px;font-size:13px;line-height:18px;color:${color.mist};">${label}<br>
                    <span style="font-size:17px;line-height:24px;font-weight:600;color:${color.chalk};word-break:break-word;">${value}</span>
                  </td>
                </tr>`

function contactMail({ name, email, message, date = new Date() }) {
  const when = dateFormat.format(date)
  const subject = `⚽ Nouveau message de ${name} via ton portfolio`
  // Ouvre une réponse déjà adressée au visiteur
  const reply = `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent('Re: votre message sur mon portfolio')}`

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${escape(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:${color.pitch};">
  <!-- Aperçu affiché par Gmail à côté de l'objet -->
  <div style="display:none;max-height:0;overflow:hidden;">${escape(message.slice(0, 120))}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.pitch}" style="background-color:${color.pitch};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.leaf}" style="max-width:600px;background-color:${color.leaf};border-radius:28px;overflow:hidden;">
          <tr>
            <td style="line-height:0;font-size:0;">
              <img src="cid:${BANNER}" width="600" alt="Portfolio d'Ilian Arichi" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:28px 28px 0 0;">
            </td>
          </tr>
          <tr>
            <td style="${font}padding:26px 24px 20px;font-size:26px;line-height:32px;font-weight:800;color:${color.chalk};">Nouveau message</td>
          </tr>
          <tr>
            <td style="padding:0 24px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${row('De', escape(name))}${row('E-mail', `<a href="${escape(reply)}" style="color:${color.run};text-decoration:none;">${escape(email)}</a>`)}${row('Reçu le', when)}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 24px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="${color.chalk}" style="${font}padding:22px;background-color:${color.chalk};border-radius:22px;font-size:17px;line-height:27px;color:${color.pitch};word-break:break-word;">${escape(message).replace(/\r?\n/g, '<br>')}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:26px 24px 30px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:340px;">
                <tr>
                  <td align="center" bgcolor="${color.run}" style="background-color:${color.run};border-radius:999px;">
                    <a href="${escape(reply)}" style="${font}display:block;padding:17px 24px;border-radius:999px;font-size:18px;line-height:22px;font-weight:700;color:${color.pitch};text-decoration:none;">Répondre</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <p style="${font}margin:18px 0 0;font-size:13px;line-height:19px;color:${color.mist};">Envoyé depuis le formulaire de ton portfolio.</p>
      </td>
    </tr>
  </table>
</body>
</html>`

  const text = `Nouveau message depuis ton portfolio

De : ${name}
E-mail : ${email}
Reçu le : ${when}

${message}

--
Pour répondre au visiteur, réponds simplement à ce mail.`

  return { subject, html, text }
}

module.exports = { contactMail, BANNER }
