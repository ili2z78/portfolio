<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import gsap from 'gsap'
import { netPath } from '../composables/net'
import { defend, dives, GOAL, goalsOf, KEEPER, myShot, powerOf, robotShot, SHOTS, SPOT, verdict } from '../composables/penalty'
import { useGames } from '../composables/useGames'
import { prefersReducedMotion } from '../composables/usePipeline'
import ModalPanel from './ModalPanel.vue'
import ShotMark from './ShotMark.vue'

const { panel } = useGames()
const reduced = prefersReducedMotion()

const WIDTH = GOAL.right - GOAL.left
const HEIGHT = GOAL.bottom - GOAL.top
const FRAME = `M${GOAL.left} ${GOAL.bottom}V80Q${GOAL.left} ${GOAL.top} 100 ${GOAL.top}H500Q${GOAL.right} ${GOAL.top} ${GOAL.right} 80V${GOAL.bottom}`
const START = { x: 300, y: 150 }
const MIN_DRAG = 25 // en dessous, c'est un clic : il place la flèche sans tirer
const shouts = { goal: 'BUT !', saved: 'Arrêté !', post: 'Poteau !', out: 'À côté !' }

const phase = ref('aim') // aim : je vise | dive : je choisis où plonger | shot : le ballon part | result | end
const mine = ref([]) // résultats de mes tirs : goal, saved, post, out
const robot = ref([]) // ceux du robot
const lastOutcome = ref(null)
const aim = reactive({ ...START })
const zone = ref(4) // où je plonge, dans dives
const incoming = ref(null) // le tir du robot, déjà décidé
const message = ref('')

const ended = computed(() => verdict(mine.value, robot.value))
const robotTurn = computed(() => phase.value === 'dive' || (phase.value !== 'aim' && incoming.value !== null))
const power = computed(() => Math.round(powerOf(aim) * 100))
// Cinq cases, puis une de plus à chaque tour de mort subite
const columns = computed(() => Math.max(SHOTS, mine.value.length, robot.value.length))
const board = computed(() => [
  { name: 'Vous', shots: mine.value },
  { name: 'Robot', shots: robot.value },
])
const action = computed(() => ({ aim: 'Tirer', dive: 'Plonger', shot: 'Le ballon part', result: incoming.value ? 'À vous de tirer' : 'Au robot de tirer', end: 'Rejouer' })[phase.value])

// La visée en mots, pour les lecteurs d'écran
const spoken = computed(() => {
  if (phase.value === 'dive') return `Plongeon ${dives[zone.value].name}.`
  if (phase.value !== 'aim') return ''
  const side = aim.x < 220 ? 'à gauche' : aim.x > 380 ? 'à droite' : 'au centre'
  const height = aim.y < GOAL.top ? 'au-dessus du but' : aim.y < 120 ? 'en haut' : aim.y < 190 ? 'à mi-hauteur' : 'en bas'
  return `Visée ${height}, ${side}. Puissance ${power.value} %.`
})

const field = ref(null)
const ball = ref(null)
const keeper = ref(null)
const kicker = ref(null)
const net = ref(null)
const shout = ref(null)
let ctx
let last = null
let drag = null

const clamp = gsap.utils.clamp
function moveAim(x, y) {
  aim.x = clamp(20, 580, x)
  aim.y = clamp(12, 300, y)
}

// --- Souris et doigt -------------------------------------------------------

// Position du doigt ou de la souris dans le dessin
function locate(event) {
  const box = field.value.getBoundingClientRect()
  return { x: ((event.clientX - box.left) / box.width) * 600, y: ((event.clientY - box.top) / box.height) * 400 }
}
function nearest(point) {
  const distances = dives.map(({ x, y }) => Math.hypot(x - point.x, y - point.y))
  return distances.indexOf(Math.min(...distances))
}

function onDown(event) {
  if (event.button) return
  const point = locate(event)
  if (phase.value === 'dive') {
    if (point.y > GOAL.bottom + 10) return
    zone.value = nearest(point)
    return dive()
  }
  if (phase.value !== 'aim') return
  drag = { id: event.pointerId, from: point, moved: false }
  field.value.setPointerCapture(event.pointerId)
}
function onMove(event) {
  const point = locate(event)
  if (phase.value === 'dive' && event.pointerType === 'mouse' && point.y <= GOAL.bottom + 10) zone.value = nearest(point)
  if (drag?.id !== event.pointerId) return
  // La flèche suit le geste, où qu'il commence sur le terrain
  const [dx, dy] = [point.x - drag.from.x, point.y - drag.from.y]
  if (!drag.moved && Math.hypot(dx, dy) < MIN_DRAG) return
  drag.moved = true
  moveAim(SPOT.x + dx, SPOT.y + dy)
}
function onUp(event) {
  if (drag?.id !== event.pointerId) return
  const { moved, from } = drag
  const point = locate(event)
  drag = null
  if (!moved) moveAim(from.x, from.y)
  // Un geste ramené au point de départ annule le tir
  else if (Math.hypot(point.x - from.x, point.y - from.y) >= MIN_DRAG) shoot()
}

// --- Clavier ----------------------------------------------------------------

const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
function onKey(event) {
  const step = arrows[event.key]
  if (!step) return
  event.preventDefault()
  if (phase.value === 'aim') moveAim(aim.x + step[0] * 14, aim.y + step[1] * 14)
  if (phase.value === 'dive') {
    const column = clamp(0, 2, (zone.value % 3) + step[0])
    const row = clamp(0, 1, Math.floor(zone.value / 3) + step[1])
    zone.value = row * 3 + column
  }
}

// --- Tirer et plonger ---------------------------------------------------------

const drawNet = (impact, push) =>
  net.value?.setAttribute('d', netPath({ width: WIDTH, height: HEIGHT, step: 20, impact: { x: impact.x - GOAL.left, y: impact.y - GOAL.top }, push }))

function shoot() {
  const result = myShot({ aim: { ...aim }, last })
  last = result.side
  animate({ ...result, from: { ...aim }, shots: mine })
}

function dive() {
  const { shot, time, delay } = incoming.value
  const { x, y } = dives[zone.value]
  animate({ shot, time, delay, from: shot, keeper: { x, y }, outcome: defend(shot, { x, y }), shots: robot })
}

function animate({ shot, from, time, delay, keeper: to, outcome, shots }) {
  phase.value = 'shot'
  const pose = { x: to.x, y: to.y, rotation: clamp(-75, 75, (to.x - KEEPER.x) * 0.5) }
  if (reduced) {
    gsap.set(keeper.value, pose)
    gsap.set(ball.value, { ...shot, scale: 0.65 })
    return finish(outcome, shots)
  }
  const run = robotTurn.value ? 0.35 : 0 // la course d'élan du robot
  ctx.add(() => {
    if (run) gsap.to(kicker.value, { x: 275, y: 325, duration: run, ease: 'power2.in' })
    gsap.to(keeper.value, { ...pose, delay: run + delay, duration: time - delay, ease: 'power1.out' })
    // Le ballon part droit, puis la déviation courbe sa course
    const flight = { t: 0 }
    gsap.to(flight, {
      t: 1,
      delay: run,
      duration: time,
      ease: 'none',
      onUpdate() {
        const { t } = flight
        gsap.set(ball.value, {
          x: SPOT.x + (from.x - SPOT.x) * t + (shot.x - from.x) * t * t,
          y: SPOT.y + (from.y - SPOT.y) * t + (shot.y - from.y) * t * t,
          scale: 1 - 0.35 * t,
          rotation: 540 * t,
        })
      },
      onComplete() {
        land(outcome, shot)
        finish(outcome, shots)
      },
    })
  })
}

// Après l'impact : le filet se tend, ou le ballon est repoussé
function land(outcome, shot) {
  ctx.add(() => {
    if (outcome === 'goal') {
      const impact = { push: 0.9 }
      gsap.to(impact, { push: 0, duration: 1.5, ease: 'elastic.out(1.1, 0.25)', onUpdate: () => drawNet(shot, impact.push) })
      gsap.to(ball.value, { y: GOAL.bottom - 10, duration: 0.7, ease: 'bounce.out' })
    } else if (outcome === 'out') {
      gsap.to(ball.value, { autoAlpha: 0, duration: 0.3 })
    } else {
      gsap.to(ball.value, { x: shot.x + (shot.x < 300 ? -50 : 50), y: 330, scale: 0.9, duration: 0.7, ease: 'bounce.out' })
    }
  })
}

async function finish(outcome, shots) {
  shots.value.push(outcome)
  lastOutcome.value = outcome
  phase.value = ended.value ? 'end' : 'result'

  const score = `${goalsOf(mine.value)} à ${goalsOf(robot.value)}`
  const level = mine.value.length === robot.value.length && goalsOf(mine.value) === goalsOf(robot.value)
  if (ended.value) message.value = ended.value === 'win' ? `Vous gagnez la séance, ${score} !` : `Le robot gagne la séance, ${score}.`
  else if (level && mine.value.length >= SHOTS) message.value = `${score} : mort subite. Le premier qui prend l'avantage gagne.`
  else message.value = `Score : ${score}.`

  await nextTick()
  if (shout.value && !reduced) ctx.add(() => gsap.fromTo(shout.value, { scale: 0.3, rotation: -8 }, { scale: 1, rotation: -3, duration: 0.6, ease: 'back.out(2.2)' }))
}

// --- Enchaîner ------------------------------------------------------------------

function place() {
  gsap.killTweensOf([ball.value, keeper.value, kicker.value])
  gsap.set(ball.value, { ...SPOT, scale: 1, rotation: 0, autoAlpha: 1 })
  gsap.set(keeper.value, { ...KEEPER, rotation: 0 })
  gsap.set(kicker.value, { x: 215, y: 325 })
  drawNet(KEEPER, 0)
}

function myTurn() {
  incoming.value = null
  Object.assign(aim, START)
  message.value = mine.value.length ? 'À vous de tirer.' : 'Vous commencez. Visez loin du gardien, et changez de côté : il retient votre dernier tir.'
  phase.value = 'aim'
}

function robotPlays() {
  incoming.value = robotShot()
  zone.value = 4
  const look = { '-1': 'à gauche', 0: 'au centre', 1: 'à droite' }[incoming.value.look]
  message.value = `Le robot regarde ${look}. Où plongez-vous ?${robot.value.length ? '' : ' Attention, il bluffe parfois.'}`
  phase.value = 'dive'
}

function start() {
  mine.value = []
  robot.value = []
  last = null
  place()
  myTurn()
}

function press() {
  if (phase.value === 'aim') shoot()
  else if (phase.value === 'dive') dive()
  else if (phase.value === 'end') start()
  else if (phase.value === 'result') {
    place()
    if (incoming.value) myTurn()
    else robotPlays()
  }
}

onMounted(() => {
  ctx = gsap.context(() => {})
  start()
})
onBeforeUnmount(() => ctx.revert())
</script>

<template>
  <ModalPanel title="Séance de penaltys" game @close="panel = null">
    <!-- Le tableau des tirs -->
    <table class="mb-4 w-full rounded-[1.4rem] bg-leaf">
      <caption class="sr-only">Tableau des tirs</caption>
      <tbody>
        <tr v-for="{ name, shots } in board" :key="name">
          <th scope="row" class="w-20 py-2 pl-5 text-left font-bold">{{ name }}</th>
          <td class="py-2">
            <ul class="flex flex-wrap gap-1.5">
              <li v-for="n in columns" :key="n"><ShotMark :outcome="shots[n - 1]" /></li>
            </ul>
          </td>
          <td class="w-14 pr-5 text-right font-mono text-2xl font-bold">{{ goalsOf(shots) }}</td>
        </tr>
      </tbody>
    </table>

    <!-- role="application" : les flèches du clavier visent, même avec un lecteur d'écran -->
    <div role="application" aria-label="Terrain. Flèches pour viser ou plonger, Entrée pour valider." @keydown="onKey">
      <svg ref="field" viewBox="0 0 600 400" class="w-full touch-none rounded-[1.6rem] bg-turf select-none" :class="{ 'cursor-crosshair': phase === 'aim', 'cursor-pointer': phase === 'dive' }" fill="none" stroke-linecap="round" aria-hidden="true" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="drag = null">
        <path :d="`M0 ${GOAL.bottom}H600V400H0Z`" class="fill-leaf" />
        <path :d="`M0 ${GOAL.bottom}H600`" class="stroke-chalk/35" stroke-width="2" />
        <ellipse :cx="SPOT.x" :cy="SPOT.y + 17" rx="9" ry="3" class="fill-chalk/60" />
        <clipPath id="penalty-frame"><path :d="FRAME" /></clipPath>
        <g clip-path="url(#penalty-frame)"><path ref="net" :transform="`translate(${GOAL.left} ${GOAL.top})`" class="stroke-chalk/25" /></g>
        <path :d="FRAME" class="stroke-chalk" stroke-width="8" />

        <!-- Où plonger -->
        <g v-if="phase === 'dive'">
          <circle v-for="({ x, y }, i) in dives" :key="i" :cx="x" :cy="y" :r="i === zone ? 34 : 26" :class="i === zone ? 'fill-pass/35 stroke-pass' : 'stroke-chalk/60'" stroke-width="3" :stroke-dasharray="i === zone ? null : '4 9'" />
        </g>

        <!-- Dans les buts : le robot, ou vous en vert -->
        <g ref="keeper">
          <path d="M-10 24-15 60M10 24 15 60" class="stroke-pitch" stroke-width="13" />
          <path d="M-17-16-37-50M17-16 37-50" :class="robotTurn ? 'stroke-pass' : 'stroke-mist'" stroke-width="12" />
          <rect x="-22" y="-26" width="44" height="56" rx="17" :class="robotTurn ? 'fill-pass' : 'fill-mist'" />
          <circle cx="-38" cy="-54" r="9" class="fill-chalk" /><circle cx="38" cy="-54" r="9" class="fill-chalk" />
          <template v-if="robotTurn">
            <circle cy="-43" r="15" fill="#e6b58d" />
            <path d="M-15-45a15 15 0 0 1 30 0q-15-7-30 0Z" fill="#4b2e1f" />
          </template>
          <template v-else>
            <path d="M0-58V-68" class="stroke-mist" stroke-width="3" /><circle cy="-70" r="4" class="fill-run" />
            <rect x="-17" y="-59" width="34" height="30" rx="11" class="fill-chalk" />
            <rect x="-12" y="-51" width="24" height="12" rx="6" class="fill-pitch" />
            <circle cx="-5" cy="-45" r="2.500" class="fill-run" /><circle cx="5" cy="-45" r="2.500" class="fill-run" />
          </template>
        </g>

        <!-- La visée : plus la flèche est longue, plus le tir est fort -->
        <g v-if="phase === 'aim'" :class="power > 70 ? 'stroke-run' : 'stroke-pass'">
          <path :d="`M${SPOT.x} ${SPOT.y}L${aim.x} ${aim.y}`" :stroke-width="4 + power / 14" stroke-opacity="0.85" />
          <path :transform="`translate(${aim.x} ${aim.y}) rotate(${(Math.atan2(aim.y - SPOT.y, aim.x - SPOT.x) * 180) / Math.PI})`" d="M-20-15 4 0-20 15" stroke-width="7" stroke-linejoin="round" />
        </g>

        <!-- Le robot qui tire : ses yeux montrent où il regarde -->
        <g v-show="robotTurn" ref="kicker">
          <path d="M-9 24-12 54M9 24 12 54" class="stroke-pitch" stroke-width="12" />
          <path d="M-17-8-30 14M17-8 30 14" class="stroke-mist" stroke-width="10" />
          <rect x="-21" y="-20" width="42" height="50" rx="16" class="fill-mist" />
          <path d="M0-60V-70" class="stroke-mist" stroke-width="3" /><circle cy="-72" r="4.500" class="fill-run" />
          <rect x="-24" y="-61" width="48" height="39" rx="15" class="fill-chalk" />
          <rect x="-18" y="-52" width="36" height="20" rx="10" class="fill-pitch" />
          <g :transform="`translate(${(incoming?.look ?? 0) * 8} 0)`"><circle cx="-5" cy="-42" r="4" class="fill-run" /><circle cx="5" cy="-42" r="4" class="fill-run" /></g>
        </g>

        <g ref="ball">
          <circle r="17" class="fill-chalk" />
          <path d="M0-7 6.600-2.200 4.100 5.700H-4.100L-6.600-2.200Z" class="fill-pitch" />
          <path d="M0-7V-17M6.600-2.200 16.200-5.200M4.100 5.700 10 13.700M-4.100 5.700-10 13.700M-6.600-2.200-16.200-5.200" class="stroke-pitch" stroke-width="1.800" />
        </g>

        <g v-if="phase === 'result' || phase === 'end'" transform="translate(300 170)">
          <text ref="shout" text-anchor="middle" class="shout stroke-pitch" :class="(lastOutcome === 'goal') !== robotTurn ? 'fill-pass' : 'fill-run'">{{ shouts[lastOutcome] }}</text>
        </g>
      </svg>

      <div class="mt-3 flex h-5 items-center justify-center gap-2 text-sm text-mist" :class="phase !== 'aim' && 'invisible'" aria-hidden="true">
        Puissance
        <span class="h-2.5 w-36 overflow-hidden rounded-full bg-seam"><span class="block h-full rounded-full" :class="power > 70 ? 'bg-run' : 'bg-pass'" :style="{ width: `${power}%` }" /></span>
      </div>

      <p class="mt-2 min-h-12 text-center leading-snug font-semibold" role="status">
        <span v-if="phase === 'result' || phase === 'end'" class="sr-only">{{ shouts[lastOutcome] }}</span>
        {{ message.replace(/ (?=[?!:])/g, '\u00a0') }}
      </p>
      <p class="sr-only" aria-live="polite">{{ spoken }}</p>

      <div class="mt-1 flex justify-center">
        <button type="button" autofocus class="btn btn-solid min-w-60 justify-center" :class="phase === 'shot' && 'opacity-60'" @click="press" @keydown.enter="$event.repeat && $event.preventDefault()">{{ action }}</button>
      </div>
    </div>
    <p class="mt-3 text-center text-sm text-mist">Pour tirer, glissez vers le but puis relâchez. Pour plonger, touchez un cercle. Au clavier : les flèches, puis Entrée.</p>
  </ModalPanel>
</template>

<style scoped>
.shout {
  font-size: 92px;
  font-weight: 850;
  font-stretch: 112%;
  stroke-width: 14px;
  stroke-linejoin: round;
  paint-order: stroke;
}
</style>
