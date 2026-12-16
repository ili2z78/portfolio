// Les règles de la séance, sans rien dessiner : PenaltyGame.vue s'occupe de l'affichage.
// Distances dans le dessin du jeu (600 x 400), durées en secondes.
export const GOAL = { left: 60, right: 540, top: 40, bottom: 250 }
export const SPOT = { x: 300, y: 358 }
export const KEEPER = { x: 300, y: 185 }
export const SHOTS = 5

const POST = 10 // une balle plus près du bord touche le montant
const REACH = { x: 62, y: 62 } // ce que le gardien couvre autour de lui
const FULL = 360 // longueur de flèche pour une puissance de 100 %

// Le robot dans les buts
const ROBOT = {
  delay: 0.12, // temps de réaction
  speed: 480, // vitesse du plongeon, par seconde
  read: 0.42, // chance qu'il parte du bon côté
  habit: 0.75, // la même, si on tire deux fois de suite au même endroit
  drift: 18, // déviation maximale du tir, au hasard
}
// Le robot qui tire : il regarde souvent, mais pas toujours, du côté où il va frapper
const HONEST = 0.75
const MISS = 0.08

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const between = (min, max, random) => min + (max - min) * random()

// Plus la flèche est longue, plus le tir est fort
export const powerOf = (aim) => clamp(Math.hypot(aim.x - SPOT.x, aim.y - SPOT.y) / FULL, 0, 1)

// Gauche, centre ou droite
export const sideOf = ({ x }) => (x < 220 ? -1 : x > 380 ? 1 : 0)

function outcomeOf(shot, keeper, reach = REACH) {
  const gap = Math.min(Math.abs(shot.x - GOAL.left), Math.abs(shot.x - GOAL.right), Math.abs(shot.y - GOAL.top))
  const near = shot.x > GOAL.left - POST && shot.x < GOAL.right + POST && shot.y > GOAL.top - POST
  if (near && gap < POST) return 'post'
  if (!near) return 'out'
  return ((shot.x - keeper.x) / reach.x) ** 2 + ((shot.y - keeper.y) / reach.y) ** 2 < 1 ? 'saved' : 'goal'
}

// --- Le visiteur tire -------------------------------------------------------
// aim : la pointe de la flèche. last : côté du tir d'avant (-1, 0, 1).
export function myShot({ aim, last = null, random = Math.random }) {
  const time = 0.95 - 0.5 * powerOf(aim)
  const { delay, speed, read, habit, drift } = ROBOT
  const shot = { x: aim.x + between(-drift, drift, random), y: Math.min(aim.y + between(-drift, drift, random) / 2, GOAL.bottom - 12) }
  const side = sideOf(shot)

  // Le gardien devine le tir, ou se trompe de côté
  const reads = random() < (side === last ? habit : read)
  const others = [-1, 0, 1].filter((value) => value !== side)
  const guess = reads ? shot : { x: KEEPER.x + others[Math.floor(random() * 2)] * 170, y: between(110, 210, random) }

  // Il avance vers ce point tant que le ballon est en l'air
  const target = { x: clamp(guess.x, 95, 505), y: clamp(guess.y, 85, 205) }
  const distance = Math.hypot(target.x - KEEPER.x, target.y - KEEPER.y)
  const progress = distance ? Math.min((Math.max(0, time - delay) * speed) / distance, 1) : 1
  const keeper = { x: KEEPER.x + (target.x - KEEPER.x) * progress, y: KEEPER.y + (target.y - KEEPER.y) * progress }

  return { time, delay, shot, side, keeper, outcome: outcomeOf(shot, keeper) }
}

// --- Le robot tire ----------------------------------------------------------
// Les six endroits où plonger
export const dives = [
  { name: 'en haut à gauche', x: 130, y: 105 }, { name: 'en haut au centre', x: 300, y: 105 }, { name: 'en haut à droite', x: 470, y: 105 },
  { name: 'en bas à gauche', x: 130, y: 195 }, { name: 'en bas au centre', x: 300, y: 195 }, { name: 'en bas à droite', x: 470, y: 195 },
]
const DIVE_REACH = { x: 92, y: 74 }

// Son tir est décidé avant le plongeon. look : le côté où il regarde
export function robotShot(random = Math.random) {
  const side = [-1, 0, 1][Math.floor(random() * 3)]
  const others = [-1, 0, 1].filter((value) => value !== side)
  const look = random() < HONEST ? side : others[Math.floor(random() * 2)]
  const shot = random() < MISS ? { x: KEEPER.x + side * 275, y: 18 } : { x: KEEPER.x + side * between(130, 215, random), y: between(62, 232, random) }
  return { time: 0.6, delay: 0.06, shot, look }
}
export const defend = (shot, dive) => outcomeOf(shot, dive, DIVE_REACH)

// --- Le score ---------------------------------------------------------------
export const goalsOf = (shots) => shots.filter((outcome) => outcome === 'goal').length

// Renvoie 'win', 'lose' ou null si la séance continue. Le visiteur tire toujours en premier.
export function verdict(mine, robot) {
  const gap = goalsOf(mine) - goalsOf(robot)
  if (mine.length <= SHOTS && robot.length <= SHOTS) {
    // Comme en vrai : on s'arrête dès que l'autre ne peut plus revenir
    if (gap > SHOTS - robot.length) return 'win'
    if (-gap > SHOTS - mine.length) return 'lose'
    return null
  }
  // Mort subite : on compare après le même nombre de tirs
  if (mine.length !== robot.length || !gap) return null
  return gap > 0 ? 'win' : 'lose'
}
