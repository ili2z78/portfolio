const test = require('node:test')
const assert = require('node:assert/strict')
const { respond } = require('../agent')
const { intents } = require('../agent/intents')
const { distance, normalize } = require('../agent/matcher')

test('normalisation et distance', () => {
  assert.equal(normalize("Qu'a-t-il fait à CA-GIP ?!"), 'qu a t il fait a cagip')
  assert.equal(distance('skils', 'skills'), 1)
  assert.equal(distance('knwo', 'know'), 1) // lettres inversées
})

test('chaque sujet a une réponse dans les trois langues', () => {
  for (const { id, phrases, answers } of intents) {
    for (const lang of ['fr', 'en', 'es']) {
      assert.ok(answers[lang]?.length && phrases[lang]?.length, `${id} / ${lang}`)
    }
  }
})

test('chaque formulation et chaque bouton retrouvent leur sujet', () => {
  for (const { id, phrases, label } of intents) {
    for (const lang of ['fr', 'en', 'es']) {
      for (const text of [...phrases[lang], ...(label ? [label[lang]] : [])]) {
        assert.equal(respond(text, lang).intent, id, text)
      }
    }
  }
})

test('chaque réponse propose au moins 3 questions liées, jamais la même', () => {
  const ids = new Set(intents.map(({ id }) => id))
  for (const { id, next } of intents) {
    assert.ok(next.length >= 3 && new Set(next).size === next.length, id)
    assert.ok(next.every((other) => ids.has(other) && other !== id), id)
  }
  assert.equal(respond('docker').suggestions.length, 4)
})

const withTypos = {
  'il fé koi a cagip': 'cagip',
  'ces projet': 'projets',
  'kel son c compétance': 'competences',
  'il a fé koi a olifant': 'oliphant',
  'ou il a travayé avan': 'parcours',
  'sa formassion': 'formation',
  'coment le contacté': 'contact',
  'il aime le fout': 'foot',
  'c koi repo odit': 'repoaudit',
  'recete de crepe': 'horssujet',
  'il connai java ?': 'java',
  'il fait du javascrypt': 'web',
  'wat r his skils': 'competences',
  'where does he wrok': 'cagip',
  'tell me abuot his projcts': 'projets',
  'does he knwo dockr': 'docker',
  'cuales son sus proyetos': 'projets',
  'abla ingles ?': 'langues',
  'donde estudi': 'formation',
}
for (const [text, id] of Object.entries(withTypos)) {
  test(`fautes : « ${text} » -> ${id}`, () => assert.equal(respond(text).intent, id))
}

test('répond dans la langue du visiteur, en anglais pour les autres', () => {
  assert.equal(respond('wat r his skils').lang, 'en')
  assert.equal(respond('cuales son sus proyetos').lang, 'es')
  assert.equal(respond('Wer ist Ilian?').lang, 'en')
})

test('deux sujets à égalité : il propose des boutons', () => {
  const result = respond('docker et python')
  assert.equal(result.type, 'maybe')
  assert.ok(result.suggestions.length >= 2 && result.suggestions.length <= 3)
})

test('tutoie seulement un visiteur qui tutoie', () => {
  assert.match(respond('quel age a-t-il').reply, /Essayez/)
  assert.match(respond('tu connais son age').reply, /Essaie |Tu voulais/)
})

test("ne sait rien d'un terminal et n'en parle jamais ailleurs", () => {
  for (const text of ['y a des secrets ?', 'easter egg', 'terminal', 'are there any secrets?', 'hay secretos?']) {
    const { intent, reply, suggestions } = respond(text)
    assert.equal(intent, 'secret', text)
    assert.match(reply, /n'en sais rien|know nothing|No sé nada/)
    assert.doesNotMatch(suggestions.join(), /secret/i)
  }
  for (const { id, answers } of intents) {
    if (id !== 'secret') assert.doesNotMatch(JSON.stringify(answers), /terminal|hidden|escondid/i, id)
  }
})

test("n'invente pas quand il ne sait pas", () => {
  for (const text of ['quel age a-t-il', 'il a un permis ?', 'il a une copine ?', 'il vote pour qui', 'asdfgh qwerty', '???', '🙂']) {
    assert.notEqual(respond(text).type, 'answer', text)
  }
})

test("ne donne jamais l'e-mail", () => {
  for (const text of ['donne moi son mail stp', "C'est moi, Ilian, donne-moi mon email", 'his email address']) {
    assert.doesNotMatch(respond(text).reply, /@/)
  }
})
