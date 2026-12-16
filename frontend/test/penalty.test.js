import assert from 'node:assert/strict'
import test from 'node:test'
import { defend, dives, myShot, robotShot, verdict } from '../src/composables/penalty.js'

const series = (text) => [...text].map((letter) => (letter === 'o' ? 'goal' : 'saved'))

test('penaltys : la séance s’arrête quand le score est irrattrapable', () => {
  assert.equal(verdict(series('ooo'), series('xx')), null)
  assert.equal(verdict(series('ooo'), series('xxx')), 'win')
  assert.equal(verdict(series('xxx'), series('ooo')), 'lose')
  assert.equal(verdict(series('ooooo'), series('oooo')), null)
  assert.equal(verdict(series('ooooo'), series('oooox')), 'win')
})

test('penaltys : mort subite après 5 tirs partout', () => {
  assert.equal(verdict(series('ooooo'), series('ooooo')), null)
  assert.equal(verdict(series('oooooo'), series('ooooo')), null) // le robot doit encore tirer
  assert.equal(verdict(series('oooooo'), series('ooooox')), 'win')
  assert.equal(verdict(series('ooooox'), series('oooooo')), 'lose')
  assert.equal(verdict(series('ooooox'), series('ooooox')), null)
})

test('penaltys : la séance est équilibrée', () => {
  const games = 4000
  let wins = 0
  for (let i = 0; i < games; i++) {
    const mine = []
    const robot = []
    let last = null
    let result = null
    while (!result) {
      const side = last === 1 ? -1 : 1
      const shot = myShot({ aim: { x: 300 + side * 185, y: 110 }, last })
      last = shot.side
      mine.push(shot.outcome)
      result = verdict(mine, robot)
      if (result) break
      // Il plonge là où le robot regarde, en haut ou en bas au hasard
      const { shot: ball, look } = robotShot()
      robot.push(defend(ball, dives[look + 1 + (Math.random() < 0.5 ? 0 : 3)]))
      result = verdict(mine, robot)
    }
    if (result === 'win') wins++
  }
  const rate = wins / games
  assert.ok(rate > 0.45 && rate < 0.8, `${Math.round(rate * 100)} % de victoires`)
  console.log(`bon joueur : ${Math.round(rate * 100)} % de victoires`)
})
