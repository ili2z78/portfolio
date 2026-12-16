// Les règles du tir, sans rien dessiner : PenaltyGame.vue s'occupe de l'affichage.
export const GOAL = { left: 60, right: 540, top: 40, bottom: 250 }
export const SPOT = { x: 300, y: 358 }
export const KEEPER = { x: 300, y: 185 }
const POST = 10 // une balle plus près du bord touche le montant
const REACH = { x: 62, y: 62 } // ce que le gardien couvre autour de lui
const FULL = 360 // longueur de flèche pour une puissance de 100 %

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const between = (min, max, random) => min + (max - min) * random()

// Plus la flèche est longue, plus le tir est fort
export const powerOf = (aim) => clamp(Math.hypot(aim.x - SPOT.x, aim.y - SPOT.y) / FULL, 0, 1)

function outcomeOf(shot, keeper) {
  const gap = Math.min(Math.abs(shot.x - GOAL.left), Math.abs(shot.x - GOAL.right), Math.abs(shot.y - GOAL.top))
  const near = shot.x > GOAL.left - POST && shot.x < GOAL.right + POST && shot.y > GOAL.top - POST
  if (near && gap < POST) return 'post'
  if (!near) return 'out'
  return ((shot.x - keeper.x) / REACH.x) ** 2 + ((shot.y - keeper.y) / REACH.y) ** 2 < 1 ? 'saved' : 'goal'
}

// aim : la pointe de la flèche. last : côté du tir d'avant (-1, 0, 1). wind : vent du moment.
export function play({ aim, level, wind = 0, last = null, random = Math.random }) {
  const time = 0.95 - 0.5 * powerOf(aim)
  const shot = { x: aim.x + wind + between(-level.drift, level.drift, random), y: Math.min(aim.y + between(-level.drift, level.drift, random) / 2, GOAL.bottom - 12) }
  const side = sideOf(shot)

  // Le gardien devine le tir, ou se trompe de côté
  const reads = random() < (side === last ? level.habit : level.read)
  const others = [-1, 0, 1].filter((value) => value !== side)
  const guess = reads ? shot : { x: KEEPER.x + others[Math.floor(random() * 2)] * 170, y: between(110, 210, random) }

  // Il avance vers ce point tant que le ballon est en l'air
  const target = { x: clamp(guess.x, 95, 505), y: clamp(guess.y, 85, 205) }
  const distance = Math.hypot(target.x - KEEPER.x, target.y - KEEPER.y)
  const progress = distance ? Math.min((Math.max(0, time - level.delay) * level.speed) / distance, 1) : 1
  const keeper = { x: KEEPER.x + (target.x - KEEPER.x) * progress, y: KEEPER.y + (target.y - KEEPER.y) * progress }

  return { time, shot, side, keeper, outcome: outcomeOf(shot, keeper) }
}

// Gauche, centre ou droite
export const sideOf = ({ x }) => (x < 220 ? -1 : x > 380 ? 1 : 0)
