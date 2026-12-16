import assert from 'node:assert/strict'
import test from 'node:test'
import { createMatch, DURATION, resultOf, step } from '../src/composables/match.js'

const STEP = 1 / 60
const still = { x: 0, y: 0, shoot: false }

// Joueurs simulés
const styles = {
  immobile: () => still,
  // Au clavier : huit directions, et il voit le terrain avec un temps de retard
  clavier({ me, bot, ball }) {
    const mine = ball.owner === 'me'
    const around = bot.x > me.x && Math.hypot(bot.x - me.x, bot.y - me.y) < 100
    const target = mine ? { x: 600, y: around ? me.y + (me.y > bot.y ? 60 : -60) : 200 } : ball
    const press = (gap) => (Math.abs(gap) < 10 ? 0 : Math.sign(gap))
    return { x: press(target.x - me.x), y: press(target.y - me.y), shoot: mine && me.x > 400 }
  },
}
const LAG = 0.2

function playMatch(style) {
  const match = createMatch()
  const queue = Array(Math.round(LAG / STEP)).fill(still)
  let time = 0
  while (!match.over) {
    queue.push(styles[style](match))
    step(match, queue.shift(), STEP)
    time += STEP
    assert.ok([match.ball.x, match.ball.y, match.me.x, match.bot.y].every(Number.isFinite))
    assert.ok(time < DURATION * 3, 'le match doit finir')
  }
  return match.score
}

test('match : le résultat suit le score', () => {
  assert.equal(resultOf({ me: 2, bot: 1 }), 'win')
  assert.equal(resultOf({ me: 1, bot: 1 }), 'draw')
  assert.equal(resultOf({ me: 0, bot: 1 }), 'lose')
})

test('match : le robot marque contre un joueur immobile', () => {
  for (let i = 0; i < 20; i++) assert.equal(resultOf(playMatch('immobile')), 'lose')
})

test('match : un joueur au clavier peut gagner comme perdre', () => {
  const results = { win: 0, draw: 0, lose: 0 }
  let goals = 0
  for (let i = 0; i < 200; i++) {
    const score = playMatch('clavier')
    results[resultOf(score)]++
    goals += score.me + score.bot
  }
  console.log('joueur au clavier :', results, `${(goals / 200).toFixed(1)} buts par match`)
  assert.ok(results.win > 30 && results.lose > 10, JSON.stringify(results))
})
