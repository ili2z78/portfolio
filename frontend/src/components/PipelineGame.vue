<script setup>
import { computed, nextTick, onBeforeUnmount, ref, shallowRef } from 'vue'
import { PENALTY, steps } from '../data/pipeline-game'
import { load, save } from '../composables/storage'
import { useGames } from '../composables/useGames'
import { prefersReducedMotion } from '../composables/usePipeline'
import Icon from './Icon.vue'
import ModalPanel from './ModalPanel.vue'
import StatusIcon from './StatusIcon.vue'

const KEY = 'portfolio-pipeline'
const { panel } = useGames()
const reduced = prefersReducedMotion()

const phase = ref('ready') // ready | play | run : les jobs passent un par un | won
const order = shallowRef([...steps]) // shallowRef : les étapes restent comparables à celles de steps
const statuses = ref({}) // id -> running | passed | failed
const message = ref('')
const elapsed = ref(0) // en secondes
const saved = load(KEY, null)
const best = ref(typeof saved === 'number' ? saved : null)
const record = ref(false)
const list = ref(null)
let startedAt = 0
let timer
let closed = false

const clock = (seconds) => `${seconds.toFixed(1).replace('.', ',')} s`
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const locked = computed(() => phase.value !== 'play')

function shuffle() {
  const mixed = [...steps]
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[mixed[i], mixed[j]] = [mixed[j], mixed[i]]
  }
  // Jamais déjà presque rangé : au moins trois étapes mal placées
  return mixed.filter((step, i) => step !== steps[i]).length >= 3 ? mixed : shuffle()
}

// --- Chrono ---------------------------------------------------------------

const tick = () => (elapsed.value = (performance.now() - startedAt) / 1000)
function resume() {
  startedAt = performance.now() - elapsed.value * 1000
  timer = setInterval(tick, 100)
}
function pause() {
  clearInterval(timer)
  tick()
}

async function start() {
  clearInterval(timer)
  order.value = shuffle()
  statuses.value = {}
  elapsed.value = 0
  record.value = false
  message.value = 'Remettez les étapes dans le bon ordre, de haut en bas.'
  phase.value = 'play'
  resume()
  await nextTick()
  list.value?.$el.querySelector('button:not(:disabled)')?.focus()
}

// --- Déplacer une étape ----------------------------------------------------

function move(from, to) {
  const next = [...order.value]
  next.splice(to, 0, ...next.splice(from, 1))
  order.value = next
  statuses.value = {}
}

// Boutons ↑ et ↓ : le focus suit l'étape déplacée
async function nudge(index, step, event) {
  const to = index + step
  if (locked.value || to < 0 || to >= steps.length) return
  const button = event.currentTarget
  move(index, to)
  message.value = `${order.value[to].name} : position ${to + 1} sur ${steps.length}.`
  await nextTick()
  button.focus()
}

const drag = ref(null) // { id, pointer, startY, startIndex, offset, slot }
function onDown(event, index) {
  if (locked.value || event.button || drag.value || event.target.closest('button')) return
  const items = list.value.$el.children
  const slot = items[1].offsetTop - items[0].offsetTop
  event.currentTarget.setPointerCapture(event.pointerId)
  drag.value = { id: order.value[index].id, pointer: event.pointerId, startY: event.clientY, startIndex: index, offset: 0, slot }
}
function onDrag(event) {
  const held = drag.value
  if (held?.pointer !== event.pointerId) return
  const travel = event.clientY - held.startY
  const index = order.value.findIndex(({ id }) => id === held.id)
  const target = Math.min(Math.max(held.startIndex + Math.round(travel / held.slot), 0), steps.length - 1)
  if (target !== index) move(index, target)
  held.offset = travel - (target - held.startIndex) * held.slot
}
function onDrop(event) {
  if (drag.value?.pointer === event.pointerId) drag.value = null
}

// --- Lancer le pipeline -----------------------------------------------------

async function run() {
  phase.value = 'run'
  pause()
  statuses.value = {}
  message.value = 'Pipeline en cours…'
  for (const [i, step] of order.value.entries()) {
    statuses.value[step.id] = 'running'
    await wait(reduced ? 0 : 350)
    if (closed) return
    if (step !== steps[i]) {
      statuses.value[step.id] = 'failed'
      elapsed.value += PENALTY
      message.value = `Échec au job ${i + 1} : « ${step.name} » n'est pas à sa place. ${PENALTY} secondes de pénalité.`
      phase.value = 'play'
      return resume()
    }
    statuses.value[step.id] = 'passed'
  }
  phase.value = 'won'
  record.value = best.value === null || elapsed.value < best.value
  if (record.value) {
    best.value = elapsed.value
    save(KEY, elapsed.value)
  }
  message.value = `Pipeline réparé en ${clock(elapsed.value)}${record.value ? ', votre meilleur temps !' : '.'}`
}

onBeforeUnmount(() => {
  closed = true
  clearInterval(timer)
})
</script>

<template>
  <ModalPanel title="Répare le pipeline" @close="panel = null">
    <template v-if="phase === 'ready'">
      <p class="px-2 text-lg leading-relaxed">Quelqu'un a mélangé les étapes de la CI, et plus rien ne part en production. Remettez les cinq étapes dans l'ordre, le plus vite possible.</p>
      <p class="mt-3 px-2 leading-relaxed text-mist">Glissez les étapes, ou utilisez leurs boutons monter et descendre. Un pipeline lancé dans le mauvais ordre coûte {{ PENALTY }} secondes.</p>
      <div class="mt-6 flex flex-wrap items-center gap-4 px-2 pb-2">
        <button type="button" autofocus class="btn btn-solid" @click="start"><Icon name="play" class="size-5" />Lancer le chrono</button>
        <span v-if="best !== null" class="text-mist">Meilleur temps : {{ clock(best) }}</span>
      </div>
    </template>

    <template v-else>
      <p class="mb-4 flex flex-wrap items-baseline justify-between gap-2 px-2">
        <span class="font-mono text-3xl font-bold text-run tabular-nums" role="timer">{{ clock(elapsed) }}</span>
        <span v-if="best !== null" class="text-sm text-mist">Meilleur temps : {{ clock(best) }}</span>
      </p>

      <TransitionGroup ref="list" tag="ol" name="swap" class="space-y-2 select-none" aria-label="Étapes du pipeline">
        <li v-for="(step, i) in order" :key="step.id" class="step relative" :class="{ held: drag?.id === step.id, 'touch-none cursor-grab': !locked }" @pointerdown="onDown($event, i)" @pointermove="onDrag" @pointerup="onDrop" @pointercancel="onDrop">
          <div class="flex items-center gap-3 rounded-[1.5rem] py-2 pr-2 pl-4 transition-[background-color,box-shadow]" :class="[{ passed: 'bg-seam', failed: 'bg-run text-pitch' }[statuses[step.id]] ?? 'bg-leaf', drag?.id === step.id && 'cursor-grabbing shadow-xl shadow-black/50']" :style="drag?.id === step.id && { transform: `translateY(${drag.offset}px) scale(1.02)` }">
            <StatusIcon v-if="statuses[step.id] && statuses[step.id] !== 'failed'" :status="statuses[step.id]" class="size-6" />
            <Icon v-else-if="statuses[step.id] === 'failed'" name="close" class="size-6" />
            <span v-else class="grid size-6 shrink-0 place-items-center font-mono text-mist" aria-hidden="true">{{ i + 1 }}</span>
            <span class="min-w-0 flex-1">
              <strong class="block font-mono">{{ step.name }}</strong>
              <span class="block text-sm leading-snug" :class="statuses[step.id] !== 'failed' && 'text-mist'">{{ step.detail }}</span>
            </span>
            <span v-if="phase !== 'won'" class="flex shrink-0">
              <button type="button" class="grid size-11 place-items-center rounded-full transition-colors hover:bg-chalk/15 aria-disabled:opacity-30" :aria-label="`Monter ${step.name}`" :aria-disabled="locked || i === 0" @click="nudge(i, -1, $event)"><Icon name="up" class="size-5" /></button>
              <button type="button" class="grid size-11 place-items-center rounded-full transition-colors hover:bg-chalk/15 aria-disabled:opacity-30" :aria-label="`Descendre ${step.name}`" :aria-disabled="locked || i === steps.length - 1" @click="nudge(i, 1, $event)"><Icon name="up" class="size-5 rotate-180" /></button>
            </span>
          </div>
        </li>
      </TransitionGroup>

      <p class="mt-4 min-h-12 px-2 text-center leading-snug font-semibold" :class="phase === 'won' && 'text-pass'" role="status">{{ message }}</p>
      <div class="mt-1 flex justify-center">
        <button v-if="phase === 'won'" type="button" class="btn btn-solid" @click="start">Rejouer</button>
        <button v-else type="button" class="btn btn-solid" :class="locked && 'opacity-60'" :aria-disabled="locked" @click="!locked && run()"><Icon name="play" class="size-5" />Lancer le pipeline</button>
      </div>

      <section v-if="phase === 'won'" class="mt-5 rounded-[1.6rem] bg-leaf p-5">
        <h3 class="text-lg font-bold">Pourquoi cet ordre ?</h3>
        <ul class="mt-3 space-y-2 leading-relaxed">
          <li v-for="step in steps" :key="step.id"><strong class="font-mono text-pass">{{ step.name }}</strong> {{ step.why }}</li>
        </ul>
      </section>
    </template>
  </ModalPanel>
</template>

<style scoped>
.held {
  z-index: 1;
}
@media (prefers-reduced-motion: no-preference) {
  .swap-move {
    transition: transform 0.25s cubic-bezier(0.2, 0.9, 0.2, 1);
  }
  /* L'étape tenue suit le doigt : elle ne doit pas s'animer en plus */
  .swap-move.held {
    transition-duration: 1ms;
  }
}
</style>
