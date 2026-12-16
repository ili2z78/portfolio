<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import gsap from 'gsap'
import { anecdotes, GOALS, levels, SHOTS } from '../data/penaltys'
import { netPath } from '../composables/net'
import { GOAL, KEEPER, play, powerOf, SPOT } from '../composables/penalty'
import { useGames } from '../composables/useGames'
import { prefersReducedMotion } from '../composables/usePipeline'
import FormationBoard from './FormationBoard.vue'
import Icon from './Icon.vue'
import ModalPanel from './ModalPanel.vue'

const { panel, cleared, goTo } = useGames()
const reduced = prefersReducedMotion()

const WIDTH = GOAL.right - GOAL.left
const HEIGHT = GOAL.bottom - GOAL.top
const FRAME = `M${GOAL.left} ${GOAL.bottom}V80Q${GOAL.left} ${GOAL.top} 100 ${GOAL.top}H500Q${GOAL.right} ${GOAL.top} ${GOAL.right} 80V${GOAL.bottom}`
const START = { x: 300, y: 150 }
const MIN_DRAG = 25 // en dessous, c'est un clic : il place la flèche sans tirer
const shouts = { goal: 'BUT !', saved: 'Arrêté !', post: 'Poteau !', out: 'À côté !' }

// On reprend au premier niveau pas encore réussi
const index = ref(Math.min(cleared.value, levels.length - 1))
const level = computed(() => levels[index.value])

const phase = ref('aim') // aim : on vise | shot : le ballon part | result : après le tir | end : fin de la série
const aim = reactive({ ...START })
const shots = ref([]) // résultats de la série : goal, saved, post, out
const wind = ref(0)
const message = ref('')
const goals = computed(() => shots.value.filter((shot) => shot === 'goal').length)
const won = computed(() => goals.value >= GOALS)
const power = computed(() => Math.round(powerOf(aim) * 100))
const rewarded = computed(() => cleared.value > index.value)

const field = ref(null)
const ball = ref(null)
const keeper = ref(null)
const net = ref(null)
const shout = ref(null)
const reward = ref(null)
let ctx
let last = null
let drag = null
let opening

const action = computed(() => ({ aim: 'Tirer', shot: 'Le ballon part', result: 'Tir suivant', end: won.value ? 'Rejouer ce niveau' : 'Retenter sa chance' })[phase.value])

// La visée en mots, pour les lecteurs d'écran
const aimText = computed(() => {
  const side = aim.x < 220 ? 'à gauche' : aim.x > 380 ? 'à droite' : 'au centre'
  const height = aim.y < GOAL.top ? 'au-dessus du but' : aim.y < 120 ? 'en haut' : aim.y < 190 ? 'à mi-hauteur' : 'en bas'
  return `Visée ${height}, ${side}. Puissance ${power.value} %.`
})
const windText = computed(() => (wind.value ? `Vent ${Math.abs(wind.value) > 55 ? 'fort' : 'léger'} vers la ${wind.value > 0 ? 'droite' : 'gauche'}` : ''))

// --- Viser ---------------------------------------------------------------

const limit = gsap.utils.clamp
function moveAim(x, y) {
  aim.x = limit(20, 580, x)
  aim.y = limit(12, 300, y)
}

// Position du doigt ou de la souris dans le dessin
function locate(event) {
  const box = field.value.getBoundingClientRect()
  return { x: ((event.clientX - box.left) / box.width) * 600, y: ((event.clientY - box.top) / box.height) * 400 }
}

function onDown(event) {
  if (event.button || phase.value === 'shot' || phase.value === 'end') return
  if (phase.value === 'result') nextShot()
  drag = { id: event.pointerId, from: locate(event), moved: false }
  field.value.setPointerCapture(event.pointerId)
}
// La flèche suit le geste, où qu'il commence sur le terrain
function onMove(event) {
  if (drag?.id !== event.pointerId) return
  const point = locate(event)
  const [dx, dy] = [point.x - drag.from.x, point.y - drag.from.y]
  if (!drag.moved && Math.hypot(dx, dy) < MIN_DRAG) return
  drag.moved = true
  moveAim(SPOT.x + dx, SPOT.y + dy)
}
function onUp(event) {
  if (drag?.id !== event.pointerId) return
  const { moved, from } = drag
  drag = null
  if (!moved) moveAim(from.x, from.y)
  // Un geste ramené au point de départ annule le tir
  else if (Math.hypot(locate(event).x - from.x, locate(event).y - from.y) >= MIN_DRAG) shoot()
}

const arrows = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }
function onKey(event) {
  const step = arrows[event.key]
  if (!step) return
  event.preventDefault()
  if (phase.value === 'result') nextShot()
  if (phase.value === 'aim') moveAim(aim.x + step[0], aim.y + step[1])
}

// --- Tirer ---------------------------------------------------------------

const drawNet = (impact, push) =>
  net.value?.setAttribute('d', netPath({ width: WIDTH, height: HEIGHT, step: 20, impact: { x: impact.x - GOAL.left, y: impact.y - GOAL.top }, push }))

function shoot() {
  phase.value = 'shot'
  const from = { ...aim }
  const result = play({ aim: from, level: level.value, wind: wind.value, last })
  last = result.side
  const { time, shot } = result
  const pose = { ...result.keeper, rotation: limit(-75, 75, (result.keeper.x - KEEPER.x) * 0.5) }

  if (reduced) {
    gsap.set(keeper.value, pose)
    gsap.set(ball.value, { ...shot, scale: 0.65 })
    return finish(result.outcome)
  }
  ctx.add(() => {
    gsap.to(keeper.value, { ...pose, delay: level.value.delay, duration: time - level.value.delay, ease: 'power1.out' })
    // Le ballon part droit, puis la déviation et le vent courbent sa course
    const flight = { t: 0 }
    gsap.to(flight, {
      t: 1,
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
      onComplete: () => land(result.outcome, shot),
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
  finish(outcome)
}

async function finish(outcome) {
  shots.value.push(outcome)
  const left = SHOTS - shots.value.length
  const over = won.value || goals.value + left < GOALS
  phase.value = over ? 'end' : 'result'

  if (won.value) {
    cleared.value = Math.max(cleared.value, index.value + 1)
    message.value = level.value.id === 'difficile' ? 'Niveau réussi ! Le terminal caché s’ouvre…' : `Niveau réussi ! Bonus débloqué : ${level.value.reward}.`
    if (level.value.id === 'difficile') opening = setTimeout(() => (panel.value = 'terminal'), 2200)
  } else if (over) message.value = `Série perdue : il fallait ${GOALS} buts.`
  else message.value = `Encore ${GOALS - goals.value} but${GOALS - goals.value > 1 ? 's' : ''} en ${left} tir${left > 1 ? 's' : ''}.`

  await nextTick()
  if (!shout.value) return // fenêtre fermée pendant le tir
  if (!reduced) ctx.add(() => gsap.fromTo(shout.value, { scale: 0.3, rotation: -8 }, { scale: 1, rotation: -3, duration: 0.6, ease: 'back.out(2.2)' }))
  if (won.value && level.value.id !== 'difficile') setTimeout(() => reward.value?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }), 1100)
}

// --- Enchaîner -----------------------------------------------------------

function nextShot() {
  gsap.killTweensOf([ball.value, keeper.value])
  gsap.set(ball.value, { ...SPOT, scale: 1, rotation: 0, autoAlpha: 1 })
  gsap.set(keeper.value, { ...KEEPER, rotation: 0 })
  drawNet(KEEPER, 0)
  const { wind: max } = level.value
  wind.value = max ? Math.round(gsap.utils.random(25, max)) * gsap.utils.random([-1, 1]) : 0
  Object.assign(aim, START)
  message.value = shots.value.length ? '' : level.value.hint
  phase.value = 'aim'
}

function start(i = index.value) {
  clearTimeout(opening)
  index.value = i
  shots.value = []
  last = null
  nextShot()
}

function press() {
  if (phase.value === 'aim') shoot()
  else if (phase.value === 'result') nextShot()
  else if (phase.value === 'end') start()
}

onMounted(() => {
  ctx = gsap.context(() => {})
  start()
})
onBeforeUnmount(() => {
  clearTimeout(opening)
  ctx.revert()
})
</script>

<template>
  <ModalPanel title="Séance de penaltys" @close="panel = null">
    <ul class="mb-4 grid grid-cols-3 gap-2" aria-label="Niveaux">
      <li v-for="(item, i) in levels" :key="item.id">
        <button type="button" class="size-full rounded-[1.4rem] px-2 py-2.5 transition-colors" :class="i === index ? 'bg-chalk text-pitch' : i <= cleared ? 'bg-leaf hover:bg-seam' : 'cursor-not-allowed bg-leaf/40 text-mist'" :disabled="i > cleared || phase === 'shot'" :aria-pressed="i === index" @click="start(i)">
          <span class="block font-bold">{{ item.name }}</span>
          <span class="block text-xs leading-snug sm:text-sm">{{ i < cleared ? 'Réussi' : i > cleared ? 'À débloquer' : 'À jouer' }}<span class="hidden sm:inline"> : {{ item.reward.toLowerCase() }}</span></span>
        </button>
      </li>
    </ul>

    <!-- role="application" : les flèches du clavier visent, même avec un lecteur d'écran -->
    <div role="application" aria-label="Terrain. Flèches pour viser, Entrée pour tirer." @keydown="onKey">
      <svg ref="field" viewBox="0 0 600 400" class="w-full touch-none rounded-[1.6rem] bg-turf select-none" :class="phase === 'aim' || phase === 'result' ? 'cursor-crosshair' : 'cursor-default'" fill="none" stroke-linecap="round" aria-hidden="true" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="drag = null">
        <path :d="`M0 ${GOAL.bottom}H600V400H0Z`" class="fill-leaf" />
        <path :d="`M0 ${GOAL.bottom}H600`" class="stroke-chalk/35" stroke-width="2" />
        <ellipse :cx="SPOT.x" :cy="SPOT.y + 17" rx="9" ry="3" class="fill-chalk/60" />
        <clipPath id="penalty-frame"><path :d="FRAME" /></clipPath>
        <g clip-path="url(#penalty-frame)"><path ref="net" :transform="`translate(${GOAL.left} ${GOAL.top})`" class="stroke-chalk/25" /></g>
        <path :d="FRAME" class="stroke-chalk" stroke-width="8" />

        <g ref="keeper">
          <path d="M-10 24-15 60M10 24 15 60" class="stroke-pitch" stroke-width="13" />
          <path d="M-17-16-37-50M17-16 37-50" class="stroke-run" stroke-width="12" />
          <rect x="-22" y="-26" width="44" height="56" rx="17" class="fill-run" />
          <circle cx="-38" cy="-54" r="9" class="fill-chalk" /><circle cx="38" cy="-54" r="9" class="fill-chalk" />
          <circle cy="-43" r="15" fill="#e6b58d" />
          <path d="M-15-45a15 15 0 0 1 30 0q-15-7-30 0Z" fill="#4b2e1f" />
        </g>

        <!-- Le vent : sa flèche a la longueur exacte de la déviation -->
        <g v-if="wind" class="stroke-chalk" stroke-width="4" stroke-linejoin="round">
          <text x="30" y="286" class="fill-chalk text-[15px] font-semibold" stroke="none">Vent</text>
          <path :d="`M${wind > 0 ? 30 : 30 - wind} 306h${wind}m${wind > 0 ? -9 : 9}-8 ${wind > 0 ? 9 : -9} 8 ${wind > 0 ? -9 : 9} 8`" />
        </g>

        <!-- La visée : plus la flèche est longue, plus le tir est fort -->
        <g v-if="phase === 'aim'" :class="power > 70 ? 'stroke-run' : 'stroke-pass'">
          <path :d="`M${SPOT.x} ${SPOT.y}L${aim.x} ${aim.y}`" :stroke-width="4 + power / 14" stroke-opacity="0.85" />
          <path :transform="`translate(${aim.x} ${aim.y}) rotate(${(Math.atan2(aim.y - SPOT.y, aim.x - SPOT.x) * 180) / Math.PI})`" d="M-20-15 4 0-20 15" stroke-width="7" stroke-linejoin="round" />
        </g>

        <g ref="ball">
          <circle r="17" class="fill-chalk" />
          <path d="M0-7 6.600-2.200 4.100 5.700H-4.100L-6.600-2.200Z" class="fill-pitch" />
          <path d="M0-7V-17M6.600-2.200 16.200-5.200M4.100 5.700 10 13.700M-4.100 5.700-10 13.700M-6.600-2.200-16.200-5.200" class="stroke-pitch" stroke-width="1.800" />
        </g>

        <g v-if="phase === 'result' || phase === 'end'" transform="translate(300 170)">
          <text ref="shout" text-anchor="middle" class="shout stroke-pitch" :class="shots.at(-1) === 'goal' ? 'fill-pass' : 'fill-run'">{{ shouts[shots.at(-1)] }}</text>
        </g>
      </svg>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 px-2 text-sm">
        <div class="flex items-center gap-2">
          <span v-for="n in SHOTS" :key="n" class="size-4 rounded-full border-2" :class="{ goal: 'border-pass bg-pass', undefined: 'border-mist/50' }[shots[n - 1]] ?? 'border-run/70 bg-run/25'" aria-hidden="true" />
          <span class="ml-1 font-semibold">{{ goals }} but{{ goals > 1 ? 's' : '' }} sur {{ GOALS }}</span>
        </div>
        <span class="flex items-center gap-2 text-mist" aria-hidden="true">Puissance
          <span class="h-2.5 w-28 overflow-hidden rounded-full bg-seam"><span class="block h-full rounded-full" :class="power > 70 ? 'bg-run' : 'bg-pass'" :style="{ width: `${power}%` }" /></span>
        </span>
      </div>

      <p class="mt-3 min-h-12 text-center leading-snug font-semibold" role="status">
        <span v-if="phase === 'result' || phase === 'end'" class="sr-only">{{ shouts[shots.at(-1)] }}</span>
        {{ message }}<span class="sr-only">{{ phase === 'aim' && windText ? ` ${windText}.` : '' }}</span>
      </p>
      <p class="sr-only" aria-live="polite">{{ phase === 'aim' ? aimText : '' }}</p>

      <div class="mt-1 flex justify-center">
        <button type="button" autofocus class="btn btn-solid min-w-60 justify-center" :class="phase === 'shot' && 'opacity-60'" @click="press" @keydown.enter="$event.repeat && $event.preventDefault()">{{ action }}</button>
      </div>
    </div>
    <p class="mt-3 text-center text-sm text-mist">Glissez vers le but puis relâchez. Au clavier : les flèches pour viser, Entrée pour tirer.</p>

    <section v-if="rewarded" ref="reward" class="mt-5 rounded-[1.6rem] bg-leaf p-5" :aria-label="`Bonus : ${level.reward}`">
      <h3 class="text-lg font-bold">Bonus : {{ level.reward }}</h3>
      <ul v-if="level.id === 'amateur'" class="mt-3 space-y-3">
        <li v-for="text in anecdotes" :key="text" class="flex gap-3 leading-relaxed"><Icon name="ball" class="mt-1 size-5 text-pass" />{{ text }}</li>
      </ul>
      <template v-else-if="level.id === 'moyen'">
        <p class="mt-1 mb-4 leading-relaxed text-mist">Mes technos, alignées comme une équipe. Touchez un joueur pour savoir où je l'ai fait jouer.</p>
        <FormationBoard compact />
        <button type="button" class="btn btn-line mt-4 mr-3" @click="goTo('stack')">Voir la section Compétences</button>
      </template>
      <button v-else type="button" class="btn btn-line mt-4" @click="panel = 'terminal'"><Icon name="terminal" class="size-5" />Ouvrir le terminal caché</button>
      <button v-if="index < levels.length - 1 && phase === 'end'" type="button" class="btn btn-solid mt-4" @click="start(index + 1)">Niveau {{ levels[index + 1].name }}</button>
    </section>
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
