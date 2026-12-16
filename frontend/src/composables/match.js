// Le moteur du mini-match, sans rien dessiner : MatchGame.vue s'occupe de l'affichage.
// Terrain de 600 x 400 vu de dessus. Le visiteur attaque vers la droite.
export const FIELD = { width: 600, height: 400 }
export const MOUTH = { top: 160, bottom: 240 } // l'ouverture des buts
export const PLAYER = 17 // rayons
export const BALL = 9
export const DURATION = 60 // secondes de jeu

const SPEED = 135
const BOT_SPEED = 0.65 // le robot court moins vite
const BOT_TACKLE = 0.2 // chance de réussir son tacle
const CARRY = 0.66 // on ralentit avec le ballon
const SHOT = 400
const FAST = 260 // au-delà, le ballon rebondit sur un joueur au lieu d'être contrôlé
const PAUSE = 1.6 // après un but

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const player = (x, face) => ({ x, y: 200, vx: 0, vy: 0, fx: face, fy: 0, wait: 0 })

export function createMatch(random = Math.random) {
  const state = { score: { me: 0, bot: 0 }, clock: DURATION, pause: 1, scorer: null, over: false, brain: { next: 0, x: 400, y: 200, side: 1 }, random }
  kickOff(state)
  return state
}

// Engagement : celui qui vient d'encaisser part plus près du ballon
function kickOff(state) {
  state.me = player(state.scorer === 'me' ? 170 : 225, 1)
  state.bot = player(state.scorer === 'bot' ? 430 : state.scorer ? 375 : 400, -1)
  state.ball = { x: 300, y: 200, vx: 0, vy: 0, owner: null, spin: 0 }
  state.scorer = null
}

function run(body, input, speed, dt) {
  const length = Math.hypot(input.x, input.y)
  const scale = length > 1 ? 1 / length : 1
  const ease = 1 - Math.exp(-12 * dt)
  body.vx += (input.x * scale * speed - body.vx) * ease
  body.vy += (input.y * scale * speed - body.vy) * ease
  body.x = clamp(body.x + body.vx * dt, PLAYER, FIELD.width - PLAYER)
  body.y = clamp(body.y + body.vy * dt, PLAYER, FIELD.height - PLAYER)
  body.wait = Math.max(0, body.wait - dt)
  if (length > 0.2) {
    body.fx = input.x / length
    body.fy = input.y / length
  }
}

function kick(ball, body, target) {
  const distance = Math.hypot(target.x - ball.x, target.y - ball.y) || 1
  ball.vx = ((target.x - ball.x) / distance) * SHOT
  ball.vy = ((target.y - ball.y) / distance) * SHOT
  ball.owner = null
  body.wait = 0.35
}

// Le tir part droit devant. S'il passe tout près du cadre, il est légèrement redressé.
function shotTarget({ ball, me }) {
  if (me.fx < 0.25) return { x: ball.x + me.fx * 100, y: ball.y + me.fy * 100 }
  const y = ball.y + (me.fy / me.fx) * (FIELD.width - ball.x)
  const inside = clamp(y, MOUTH.top + 14, MOUTH.bottom - 14)
  return { x: FIELD.width, y: Math.abs(y - inside) < 45 ? inside : y }
}

// --- Le robot -----------------------------------------------------------------
function think(state, dt) {
  const { brain, bot, me, ball, random } = state
  brain.next -= dt
  if (brain.next <= 0) {
    brain.next = 0.16 // il ne change d'avis que six fois par seconde
    if (ball.owner === 'bot') {
      // Il vise le but et contourne le visiteur
      const close = me.x < bot.x + 10 && gap(me, bot) < 105
      if (!close) brain.side = me.y > bot.y ? -1 : 1
      brain.x = close ? bot.x - 60 : 0
      brain.y = close ? clamp(bot.y + brain.side * 75, 40, 360) : 200
      const open = Math.abs(me.y - bot.y) > 26 || me.x > bot.x
      if (bot.x < 180 && Math.abs(bot.y - 200) < 130 && (open || random() < 0.12)) {
        const corner = me.y > 200 ? MOUTH.top + 14 : MOUTH.bottom - 14
        kick(ball, bot, { x: 0, y: corner + (random() - 0.5) * 75 })
      }
    } else if (ball.owner === 'me' && gap(bot, me) > 130) {
      // Il se place entre le ballon et son but
      brain.x = ball.x + (FIELD.width - ball.x) * 0.35
      brain.y = ball.y + (200 - ball.y) * 0.35
    } else {
      brain.x = ball.x + ball.vx * 0.22
      brain.y = ball.y + ball.vy * 0.22
    }
  }
  const [dx, dy] = [brain.x - bot.x, brain.y - bot.y]
  const distance = Math.hypot(dx, dy)
  return distance < 6 ? { x: 0, y: 0 } : { x: dx / distance, y: dy / distance }
}

// --- Le ballon ------------------------------------------------------------------
function moveBall(state, dt) {
  const { ball } = state
  if (ball.owner) {
    const body = state[ball.owner]
    const ease = 1 - Math.exp(-18 * dt)
    const reach = PLAYER + BALL - 2
    ball.x += (body.x + body.fx * reach - ball.x) * ease
    ball.y += (body.y + body.fy * reach - ball.y) * ease
    ball.vx = body.vx
    ball.vy = body.vy
  } else {
    const friction = Math.exp(-0.9 * dt)
    ball.vx *= friction
    ball.vy *= friction
    ball.x += ball.vx * dt
    ball.y += ball.vy * dt
  }
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 4

  if (ball.y < BALL || ball.y > FIELD.height - BALL) {
    ball.y = clamp(ball.y, BALL, FIELD.height - BALL)
    ball.vy *= -0.75
  }
  const inMouth = ball.y > MOUTH.top && ball.y < MOUTH.bottom
  if (ball.x < BALL || ball.x > FIELD.width - BALL) {
    if (!inMouth) {
      ball.x = clamp(ball.x, BALL, FIELD.width - BALL)
      ball.vx *= -0.75
    } else if (ball.x < -BALL * 0.5 || ball.x > FIELD.width + BALL * 0.5) return ball.x < 0 ? 'bot' : 'me'
  }
  return null
}

// Contrôle, tacle ou rebond
function contact(state) {
  const { ball } = state
  for (const name of state.random() < 0.5 ? ['me', 'bot'] : ['bot', 'me']) {
    const body = state[name]
    if (ball.owner === name || body.wait > 0) continue
    if (gap(body, ball) > PLAYER + BALL + 8) continue
    if (ball.owner) {
      const loser = state[ball.owner]
      if (loser.wait > 0) continue // il vient de récupérer le ballon : protégé un instant
      if (name === 'bot' && state.random() > BOT_TACKLE) {
        body.wait = 0.6 // tacle manqué : le visiteur a le temps de passer
        continue
      }
      loser.wait = 0.7
      body.wait = 0.45
      ball.owner = name
    } else if (Math.hypot(ball.vx, ball.vy) > FAST) {
      // Trop fort pour être contrôlé
      const distance = gap(body, ball) || 1
      const speed = Math.hypot(ball.vx, ball.vy) * 0.45
      ball.vx = ((ball.x - body.x) / distance) * speed
      ball.vy = ((ball.y - body.y) / distance) * speed
    } else {
      ball.owner = name
    }
  }
}

// Avance le match de dt secondes. input : { x, y, shoot }, x et y entre -1 et 1.
// Renvoie 'goal' ou 'end' quand il se passe quelque chose.
export function step(state, input, dt) {
  if (state.over) return null
  if (state.pause > 0) {
    state.pause -= dt
    if (state.pause <= 0 && state.scorer) kickOff(state)
    return null
  }
  state.clock = Math.max(0, state.clock - dt)
  if (!state.clock) {
    state.over = true
    return 'end'
  }

  const { me, bot, ball } = state
  run(me, input, SPEED * (ball.owner === 'me' ? CARRY : 1), dt)
  if (input.shoot && ball.owner === 'me') kick(ball, me, shotTarget(state))
  run(bot, think(state, dt), SPEED * BOT_SPEED * (ball.owner === 'bot' ? CARRY : 1), dt)

  // Deux joueurs ne se traversent pas
  const distance = gap(me, bot) || 1
  const overlap = PLAYER * 2 - distance
  if (overlap > 0) {
    const [x, y] = [((me.x - bot.x) / distance) * overlap * 0.5, ((me.y - bot.y) / distance) * overlap * 0.5]
    me.x += x
    me.y += y
    bot.x -= x
    bot.y -= y
  }

  contact(state)
  const scorer = moveBall(state, dt)
  if (!scorer) return null
  state.score[scorer]++
  state.scorer = scorer
  state.pause = PAUSE
  return 'goal'
}

export const resultOf = ({ me, bot }) => (me > bot ? 'win' : me < bot ? 'lose' : 'draw')
