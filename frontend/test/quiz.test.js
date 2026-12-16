import assert from 'node:assert/strict'
import test from 'node:test'
import { shuffle } from '../src/composables/shuffle.js'
import { questions, QUESTIONS } from '../src/data/quiz.js'

test('quiz : assez de questions, toutes complètes', () => {
  assert.ok(questions.length > QUESTIONS)
  assert.equal(new Set(questions.map(({ text }) => text)).size, questions.length)
  for (const { text, options, why } of questions) {
    assert.equal(new Set(options).size, 4, text)
    assert.ok(why, text)
  }
})

test('quiz : rien de privé', () => {
  assert.doesNotMatch(JSON.stringify(questions), /@|\b0[1-9]([ .]?\d\d){4}\b|contrat|salaire/i)
})

test('mélange : les mêmes éléments, sans toucher à l’original', () => {
  const list = [1, 2, 3, 4, 5]
  assert.deepEqual(shuffle(list).sort(), [1, 2, 3, 4, 5])
  assert.deepEqual(list, [1, 2, 3, 4, 5])
})
