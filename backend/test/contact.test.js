const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const mailer = require('../mailer')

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

test("l'e-mail envoyé à Resend : texte brut, réponse vers le visiteur", async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{}'))
  await mailer.sendContact(valid)
  const body = JSON.parse(fetch.mock.calls[0].arguments[1].body)
  assert.equal(body.reply_to, 'ada@example.com')
  assert.equal(body.html, undefined)
})
