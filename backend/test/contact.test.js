const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const mailer = require('../mailer')
const { contactMail } = require('../mail-template')

const valid = { name: 'Ada', email: 'ada@example.com', message: 'Bonjour !', website: '' }

// Un serveur neuf par test : les compteurs de limite repartent de zéro. Aucun vrai envoi.
async function start(t, { configured = true, send = async () => {} } = {}) {
  t.mock.method(console, 'error', () => {})
  t.mock.method(mailer, 'isConfigured', () => configured)
  const sent = t.mock.method(mailer, 'sendContact', send)
  delete require.cache[require.resolve('../routes/contact')]
  const app = express().use(express.json()).use('/api/contact', require('../routes/contact'))
  const server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  t.after(() => server.close())
  const post = (body) =>
    fetch(`http://localhost:${server.address().port}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  return { post, sent: sent.mock }
}

test('un message valide est envoyé, nom sur une seule ligne', async (t) => {
  const { post, sent } = await start(t)
  assert.equal((await post({ ...valid, name: ' Ada\r\nLovelace ' })).status, 200)
  assert.deepEqual(sent.calls[0].arguments[0], { name: 'Ada Lovelace', email: 'ada@example.com', message: 'Bonjour !' })
})

test('champ piège rempli : réponse normale, mais rien ne part', async (t) => {
  const { post, sent } = await start(t)
  assert.equal((await post({ ...valid, website: 'http://spam' })).status, 200)
  assert.equal(sent.callCount(), 0)
})

test('champs vides, trop longs ou mal formés : refusés', async (t) => {
  const { post, sent } = await start(t)
  for (const wrong of [{ name: ' ' }, { message: 'a'.repeat(2001) }, { email: 'ada@' }, { email: ['a@b.fr'] }]) {
    assert.equal((await post({ ...valid, ...wrong })).status, 400, JSON.stringify(wrong).slice(0, 40))
  }
  assert.equal(sent.callCount(), 0)
})

test('au 6e message en une heure : bloqué', async (t) => {
  const { post } = await start(t)
  for (let i = 0; i < 5; i++) assert.equal((await post(valid)).status, 200)
  assert.equal((await post(valid)).status, 429)
})

test("panne ou clé absente : une erreur claire, sans détail technique", async (t) => {
  const down = await start(t, { send: async () => { throw new Error('clé re_secret refusée') } })
  const res = await down.post(valid)
  assert.equal(res.status, 502)
  assert.doesNotMatch(await res.text(), /re_secret/)
})

test('sans clé dans le .env : 503', async (t) => {
  const { post } = await start(t, { configured: false })
  assert.equal((await post(valid)).status, 503)
})

test("l'e-mail envoyé à Resend : réponse vers le visiteur, image jointe", async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{}'))
  await mailer.sendContact(valid)
  const body = JSON.parse(fetch.mock.calls[0].arguments[1].body)
  assert.equal(body.reply_to, 'ada@example.com')
  assert.equal(body.subject, '⚽ Nouveau message de Ada via ton portfolio')
  assert.ok(body.html.includes(`cid:${body.attachments[0].content_id}`))
  assert.ok(body.text.includes('Bonjour !'))
})

test('template : rien de ce que tape le visiteur ne devient du HTML', () => {
  const evil = '<img src=x onerror=alert(1)>'
  const { html, text } = contactMail({ name: evil, email: `a"b'&?cc=x@example.com`, message: `${evil}\nligne 2`, date: new Date('2026-12-16T11:05:00Z') })
  assert.ok(!html.includes('<img src=x'))
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;<br>ligne 2'))
  assert.ok(html.includes('mailto:a%22b&#39;%26%3Fcc%3Dx@example.com?subject='))
  assert.match(text, /mercredi 16 décembre 2026 .*12:05/) // heure de Paris
})
