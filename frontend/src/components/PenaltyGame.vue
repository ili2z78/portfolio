<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import gsap from 'gsap'
import { bonuses } from '../data/profile'
import { netPath } from '../composables/net'
import { useGames } from '../composables/useGames'
import { prefersReducedMotion, usePipeline } from '../composables/usePipeline'
import Icon from './Icon.vue'
import ModalPanel from './ModalPanel.vue'

const { panel, unlocked, goTo } = useGames()
const { stages } = usePipeline()

// Le but, dans un dessin de 600 x 400
const GOAL = { left: 60, right: 540, top: 40, bottom: 250 }
const WIDTH = GOAL.right - GOAL.left
const HEIGHT = GOAL.bottom - GOAL.top
const SPOT = { x: 300, y: 358 }
const KEEPER = { x: 300, y: 185 }
const POST = 10 // une balle plus près du bord touche le montant
const REACH = { x: 70, y: 66 } // ce que le gardien couvre autour de lui
const FRAME = `M${GOAL.left} ${GOAL.bottom}V80Q${GOAL.left} ${GOAL.top} 100 ${GOAL.top}H500Q${GOAL.right} ${GOAL.top} ${GOAL.right} 80V${GOAL.bottom}`

// Sans animation : on choisit une zone au lieu d'arrêter le viseur
const reduced = prefersReducedMotion()
const zones = [
  { name: 'Haut gauche', x: 88, y: 72 }, { name: 'Haut centre', x: 300, y: 72 }, { name: 'Haut droite', x: 512, y: 72 },
  { name: 'Bas gauche', x: 88, y: 215 }, { name: 'Bas centre', x: 300, y: 215 }, { name: 'Bas droite', x: 512, y: 215 },
]

const phase = ref('x') // x : direction | y : hauteur | shot : le ballon part | over : résultat
const aim = reactive({ x: SPOT.x, y: GOAL.bottom })
const hint = reduced ? 'Choisissez où tirer.' : 'Arrêtez le viseur deux fois : la direction, puis la hauteur.'
const message = ref(hint)
const ball = ref(null)
const keeper = ref(null)
const net = ref(null)
let ctx
let time = 0

const won = computed(() => unlocked.value === stages.length)
const last = computed(() => stages[unlocked.value - 1])
const action = computed(() => {
  if (phase.value === 'x') return 'Bloquer la direction'
  if (phase.value === 'y') return 'Tirer'
  if (phase.value === 'shot') return 'Le ballon part'
  return 'Tirer encore'
})

const drawNet = (impact, push) =>
  net.value?.setAttribute('d', netPath({ width: WIDTH, height: HEIGHT, step: 20, impact: { x: impact.x - GOAL.left, y: impact.y - GOAL.top }, push }))

// Le viseur va et vient, un peu plus vite à chaque but. Il dépasse les poteaux : gare au tir manqué.
function sweep(_, delta) {
  if (phase.value !== 'x' && phase.value !== 'y') return
  time += (delta / 1000) * (1.7 + unlocked.value * 0.18)
  if (phase.value === 'x') aim.x = 300 + 254 * Math.sin(time)
  else aim.y = 132 + 100 * Math.cos(time)
}

function result(shot, dive) {
  const inside = shot.x > GOAL.left && shot.x < GOAL.right && shot.y > GOAL.top
  const gap = Math.min(Math.abs(shot.x - GOAL.left), Math.abs(shot.x - GOAL.right), Math.abs(shot.y - GOAL.top))
  if (gap < POST) return 'post'
  if (!inside) return 'out'
  return ((shot.x - dive.x) / REACH.x) ** 2 + ((shot.y - dive.y) / REACH.y) ** 2 < 1 ? 'saved' : 'goal'
}

function shoot() {
  phase.value = 'shot'
  const shot = { x: aim.x, y: aim.y }
  // Le gardien choisit son côté au hasard, sans regarder le tir
  const side = gsap.utils.random([-1, 0, 1])
  const dive = { x: 300 + side * gsap.utils.random(105, 165), y: side ? gsap.utils.random(135, 200) : gsap.utils.random(130, 185) }
  const outcome = result(shot, dive)
  const pose = { x: dive.x, y: dive.y, rotation: side * 72 }

  if (reduced) {
    gsap.set(keeper.value, pose)
    gsap.set(ball.value, { ...shot, scale: 0.65 })
    return finish(outcome)
  }
  ctx.add(() => {
    gsap.to(keeper.value, { ...pose, duration: 0.5, delay: 0.08, ease: 'power2.out' })
    gsap.to(ball.value, { ...shot, scale: 0.65, rotation: 540, duration: 0.5, ease: 'power1.out', onComplete: () => land(outcome, shot) })
  })
}

// Après l'impact : le filet se tend, ou le ballon est repoussé
function land(outcome, shot) {
  ctx.add(() => {
    if (outcome === 'goal') {
      const impact = { push: 0.9 }
      gsap.to(impact, { push: 0, duration: 1.5, ease: 'elastic.out(1.1, 0.25)', onUpdate: () => drawNet(shot, impact.push) })
      gsap.to(ball.value, { y: GOAL.bottom - 10, duration: 0.7, ease: 'bounce.out' })
    } else if (outcome !== 'out') {
      gsap.to(ball.value, { x: shot.x + (shot.x < 300 ? -50 : 50), y: 330, scale: 0.9, duration: 0.7, ease: 'bounce.out' })
    } else {
      gsap.to(ball.value, { autoAlpha: 0, duration: 0.3 })
    }
  })
  finish(outcome)
}

function finish(outcome) {
  if (outcome === 'goal') unlocked.value++
  message.value = {
    goal: won.value ? 'But ! Les six sections sont débloquées.' : `But ! Section débloquée : ${last.value?.name}.`,
    saved: 'Arrêt du gardien !',
    post: 'Sur le montant !',
    out: 'À côté !',
  }[outcome]
  phase.value = 'over'
}

function reset() {
  if (won.value) unlocked.value = 0
  gsap.killTweensOf([ball.value, keeper.value])
  gsap.set(ball.value, { ...SPOT, scale: 1, rotation: 0, autoAlpha: 1 })
  gsap.set(keeper.value, { ...KEEPER, rotation: 0 })
  time = 0
  Object.assign(aim, { x: SPOT.x, y: GOAL.bottom })
  message.value = hint
  phase.value = 'x'
}

function press() {
  if (phase.value === 'x') {
    time = 0
    phase.value = 'y'
  } else if (phase.value === 'y') shoot()
  else if (phase.value === 'over') reset()
}
function pickZone(zone) {
  if (phase.value === 'over') reset()
  Object.assign(aim, { x: zone.x, y: zone.y })
  shoot()
}

onMounted(() => {
  ctx = gsap.context(() => {})
  drawNet(KEEPER, 0)
  reset()
  if (!reduced) gsap.ticker.add(sweep)
})
onBeforeUnmount(() => {
  gsap.ticker.remove(sweep)
  ctx.revert()
})
</script>

<template>
  <ModalPanel title="Séance de penaltys" @close="panel = null">
    <svg viewBox="0 0 600 400" class="w-full rounded-[1.6rem] bg-turf select-none" :class="!reduced && 'cursor-pointer'" fill="none" stroke-linecap="round" aria-hidden="true" @click="!reduced && press()">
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

      <g v-if="!reduced && (phase === 'x' || phase === 'y')" class="stroke-run" stroke-width="3">
        <path v-if="phase === 'x'" :d="`M${aim.x} 20V${GOAL.bottom + 8}`" stroke-dasharray="3 9" />
        <g v-else :transform="`translate(${aim.x} ${aim.y})`"><circle r="15" /><path d="M-23 0H-9M9 0H23M0-23V-9M0 9V23" /></g>
      </g>

      <g ref="ball">
        <circle r="17" class="fill-chalk" />
        <path d="M0-7 6.600-2.200 4.100 5.700H-4.100L-6.600-2.200Z" class="fill-pitch" />
        <path d="M0-7V-17M6.600-2.200 16.200-5.200M4.100 5.700 10 13.700M-4.100 5.700-10 13.700M-6.600-2.200-16.200-5.200" class="stroke-pitch" stroke-width="1.800" />
      </g>
    </svg>

    <p class="mt-4 min-h-7 text-center text-lg font-semibold" role="status">{{ message }}</p>

    <div v-if="reduced" class="mt-3 grid grid-cols-3 gap-2">
      <button v-for="zone in zones" :key="zone.name" type="button" class="btn btn-line justify-center !px-2 text-sm" @click="pickZone(zone)">{{ zone.name }}</button>
    </div>
    <div v-else class="mt-3 flex justify-center">
      <button type="button" autofocus class="btn btn-solid min-w-60 justify-center" :class="phase === 'shot' && 'opacity-60'" @click="press" @keydown="$event.repeat && $event.preventDefault()">{{ won && phase === 'over' ? 'Recommencer' : action }}</button>
    </div>

    <!-- Les sections : chaque but débloque la suivante -->
    <ol class="mt-5 flex flex-wrap justify-center gap-2" aria-label="Sections à débloquer">
      <li v-for="(stage, i) in stages" :key="stage.id">
        <button v-if="i < unlocked" type="button" class="badge hover:bg-pass hover:text-pitch" @click="goTo(stage.id)">{{ stage.name }}</button>
        <span v-else class="badge inline-block !bg-seam/50 !text-mist">{{ stage.name }}<span class="sr-only"> (à débloquer)</span></span>
      </li>
    </ol>

    <div v-if="last" :key="last.id" class="mt-5 rounded-[1.6rem] bg-leaf p-5">
      <p class="leading-relaxed">{{ bonuses[last.id] }}</p>
      <button v-if="won" type="button" class="btn btn-line mt-4" @click="panel = 'terminal'"><Icon name="terminal" class="size-5" />Ouvrir le terminal caché</button>
      <button v-else type="button" class="btn btn-line mt-4" @click="goTo(last.id)">Voir la section {{ last.name }}</button>
    </div>
  </ModalPanel>
</template>
