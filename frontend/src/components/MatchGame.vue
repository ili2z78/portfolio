<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { BALL, createMatch, DURATION, FIELD, MOUTH, PLAYER, resultOf, step } from '../composables/match'
import { useGames } from '../composables/useGames'
import ModalPanel from './ModalPanel.vue'
import TouchStick from './TouchStick.vue'

const { panel } = useGames()
const endings = { win: 'Victoire !', draw: 'Match nul', lose: 'Défaite' }

const phase = ref('ready') // ready | play | over
const score = ref({ me: 0, bot: 0 })
const clock = ref(DURATION)
const shout = ref('') // BUT ! pendant l'arrêt de jeu
const news = ref('') // pour les lecteurs d'écran
const result = computed(() => resultOf(score.value))

const field = ref(null)
const me = ref(null)
const bot = ref(null)
const ball = ref(null)
const replay = ref(null)
let match = createMatch()
let frame
let before = 0

// --- Commandes ---------------------------------------------------------------

// ZQSD par la position des touches : marche aussi en WASD sur un clavier anglais
const keys = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
}
const held = new Set()
let stick = { x: 0, y: 0 }
let shooting = false

function onKey(event) {
  if (phase.value !== 'play' || event.ctrlKey || event.altKey || event.metaKey) return
  if (event.code === 'Space') {
    event.preventDefault()
    if (!event.repeat) shooting = true
  } else if (keys[event.code]) {
    event.preventDefault()
    held.add(event.code)
  }
}
const onKeyUp = (event) => held.delete(event.code)
// Fenêtre quittée touche enfoncée : on ne reçoit jamais le relâchement
const letGo = () => held.clear()

function readInput() {
  const pressed = new Set([...held].map((code) => keys[code]))
  const x = pressed.has('right') - pressed.has('left')
  const y = pressed.has('down') - pressed.has('up')
  const input = x || y ? { x, y } : stick
  const shoot = shooting
  shooting = false
  return { ...input, shoot }
}

// --- Boucle du jeu ------------------------------------------------------------

const angle = ({ fx, fy }) => (Math.atan2(fy, fx) * 180) / Math.PI
function draw() {
  for (const [el, body] of [[me.value, match.me], [bot.value, match.bot]]) el?.setAttribute('transform', `translate(${body.x} ${body.y}) rotate(${angle(body)})`)
  ball.value?.setAttribute('transform', `translate(${match.ball.x} ${match.ball.y}) rotate(${match.ball.spin % 360})`)
}

function loop(now) {
  // Onglet caché ou saccade : jamais plus d'un trentième de seconde d'un coup
  const dt = Math.min((now - before) / 1000, 1 / 30)
  before = now
  const event = step(match, readInput(), dt)
  clock.value = match.clock
  if (event === 'goal') {
    score.value = { ...match.score }
    shout.value = match.scorer === 'me' ? 'BUT !' : 'But du robot'
    news.value = `${shout.value} ${match.score.me} à ${match.score.bot}.`
  } else if (shout.value && match.pause <= 0) shout.value = ''
  draw()
  if (event === 'end') return finish()
  frame = requestAnimationFrame(loop)
}

async function start() {
  cancelAnimationFrame(frame)
  match = createMatch()
  score.value = { me: 0, bot: 0 }
  clock.value = DURATION
  shout.value = ''
  news.value = 'Le match commence.'
  held.clear()
  stick = { x: 0, y: 0 }
  shooting = false
  phase.value = 'play'
  await nextTick()
  field.value?.focus({ preventScroll: true })
  before = performance.now()
  frame = requestAnimationFrame(loop)
}

async function finish() {
  phase.value = 'over'
  shout.value = ''
  news.value = `${endings[result.value]} ${score.value.me} à ${score.value.bot}.`
  // Le temps de relâcher les touches : un tir de trop ne relance pas le match
  await new Promise((resolve) => setTimeout(resolve, 600))
  replay.value?.focus()
}

onMounted(() => {
  draw()
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', letGo)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('blur', letGo)
})
</script>

<template>
  <ModalPanel title="Mini-match" game @close="panel = null">
    <div class="mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-1 rounded-full bg-leaf px-4 py-2 sm:gap-4 sm:px-5">
      <p class="flex items-center gap-1.5 text-sm font-bold sm:gap-3 sm:text-base"><span class="size-3.5 shrink-0 rounded-full bg-pass" />Vous <span class="ml-auto font-mono text-2xl">{{ score.me }}</span></p>
      <p class="w-16 text-center font-mono text-lg tabular-nums" :class="clock <= 10 && phase === 'play' ? 'text-run' : 'text-mist'" role="timer">{{ Math.ceil(clock) }} s</p>
      <p class="flex items-center gap-1.5 text-sm font-bold sm:gap-3 sm:text-base"><span class="mr-auto font-mono text-2xl">{{ score.bot }}</span>Robot <span class="size-3.5 shrink-0 rounded-full bg-run" /></p>
    </div>

    <div class="layout">
      <div ref="field" tabindex="-1" role="application" aria-label="Terrain de foot. Flèches pour courir, espace pour tirer." class="field relative outline-none">
        <svg :viewBox="`-28 -8 ${FIELD.width + 56} ${FIELD.height + 16}`" class="w-full select-none" fill="none" aria-hidden="true">
          <!-- Les buts -->
          <g class="fill-turf stroke-chalk" stroke-width="4" stroke-linejoin="round">
            <path :d="`M0 ${MOUTH.top}H-14Q-24 ${MOUTH.top} -24 ${MOUTH.top + 10}V${MOUTH.bottom - 10}Q-24 ${MOUTH.bottom} -14 ${MOUTH.bottom}H0`" />
            <path :d="`M600 ${MOUTH.top}H614Q624 ${MOUTH.top} 624 ${MOUTH.top + 10}V${MOUTH.bottom - 10}Q624 ${MOUTH.bottom} 614 ${MOUTH.bottom}H600`" />
          </g>
          <clipPath id="match-field"><rect width="600" height="400" rx="26" /></clipPath>
          <g clip-path="url(#match-field)"><rect v-for="n in 10" :key="n" :x="(n - 1) * 60" width="60.500" height="400" :fill="n % 2 ? '#1b5a3f' : '#1f6547'" /></g>
          <g class="stroke-chalk/40" stroke-width="2.500">
            <rect width="600" height="400" rx="26" />
            <path d="M300 0V400M0 105H70Q85 105 85 120V280Q85 295 70 295H0M600 105H530Q515 105 515 120V280Q515 295 530 295H600" />
            <circle cx="300" cy="200" r="52" />
          </g>

          <!-- Vus de dessus : le maillot, les bras, la tête, et un repère vers l'avant -->
          <g ref="bot">
            <ellipse rx="11" :ry="PLAYER" class="fill-run" /><path :d="`M${PLAYER + 3} 0h5`" class="stroke-run" stroke-width="5" stroke-linecap="round" />
            <rect x="-8" y="-9" width="17" height="18" rx="6" class="fill-chalk" /><rect x="2" y="-6" width="5" height="12" rx="2.500" class="fill-pitch" />
          </g>
          <g ref="me">
            <ellipse rx="11" :ry="PLAYER" class="fill-pass" /><path :d="`M${PLAYER + 3} 0h5`" class="stroke-pass" stroke-width="5" stroke-linecap="round" />
            <circle r="9" fill="#4b2e1f" /><path d="M4-7.500A9 9 0 0 1 4 7.500Q7 0 4-7.500Z" fill="#e6b58d" />
          </g>
          <g ref="ball">
            <circle :r="BALL" class="fill-chalk" />
            <path d="M0-4 3.800-1.200 2.400 3.200H-2.400L-3.800-1.200Z" class="fill-pitch" />
            <path d="M0-4V-9M3.800-1.200 8.500-2.800M2.400 3.200 5.300 7.200M-2.400 3.200-5.300 7.200M-3.800-1.200-8.500-2.800" class="stroke-pitch" stroke-width="1.200" />
          </g>
        </svg>

        <p v-if="shout" class="shout display pointer-events-none absolute inset-0 grid place-items-center text-[clamp(2rem,9vw,4.500rem)]" :class="match.scorer === 'me' ? 'text-pass' : 'text-run'" aria-hidden="true">{{ shout }}</p>

        <div v-if="phase !== 'play'" class="absolute inset-0 grid place-items-center rounded-[1.6rem] bg-pitch/70 text-center">
          <div v-if="phase === 'ready'">
            <button type="button" autofocus class="btn btn-solid" @click="start">Coup d'envoi</button>
          </div>
          <div v-else>
            <p class="display text-[clamp(2rem,8vw,4rem)]" :class="{ win: 'text-pass', lose: 'text-run' }[result]">{{ endings[result] }}</p>
            <p class="mt-1 font-mono text-2xl">{{ score.me }} à {{ score.bot }}</p>
            <button ref="replay" type="button" class="btn btn-solid mt-4" @click="start">Rejouer</button>
          </div>
        </div>
      </div>

      <!-- Commandes tactiles -->
      <template v-if="phase === 'play'">
        <TouchStick class="stick hidden pointer-coarse:grid" @move="stick = $event" />
        <button type="button" tabindex="-1" class="shoot hidden size-24 touch-none rounded-full bg-run text-xl font-bold text-pitch select-none active:scale-95 pointer-coarse:block" @pointerdown.prevent="shooting = true" @contextmenu.prevent>Tir</button>
      </template>
    </div>

    <p class="help mt-3 text-center text-sm leading-relaxed text-mist">
      Vous êtes en vert et vous attaquez vers la droite. Passez sur le ballon pour le prendre, ou sur le robot pour le lui voler.
      <span class="pointer-coarse:hidden">Flèches ou ZQSD pour courir, espace pour tirer.</span>
      <span class="hidden pointer-coarse:inline">Le joystick pour courir, le bouton pour tirer.</span>
    </p>
    <p class="sr-only" role="status">{{ news }}</p>
  </ModalPanel>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template: 'field field' auto 'stick shoot' auto / 1fr 1fr;
  align-items: center;
  row-gap: 1rem;
}
.field { grid-area: field; }
.stick { grid-area: stick; justify-self: start; }
.shoot { grid-area: shoot; justify-self: end; }

/* Téléphone couché : les commandes passent de chaque côté du terrain */
@media (pointer: coarse) and (orientation: landscape) and (height < 34rem) {
  .layout {
    grid-template: 'stick field shoot' auto / auto 1fr auto;
    column-gap: 0.75rem;
  }
  .field svg {
    max-height: calc(100svh - 12rem);
  }
  .stick { width: 6.5rem; height: 6.5rem; }
  .shoot { width: 5rem; height: 5rem; }
  .help { display: none; }
}

.shout {
  text-shadow: 0 4px 0 var(--color-pitch), 0 0 24px var(--color-pitch);
}
@media (prefers-reduced-motion: no-preference) {
  .shout {
    animation: pop 0.5s cubic-bezier(0.3, 1.8, 0.5, 1);
  }
}
@keyframes pop {
  from { transform: scale(0.3) rotate(-8deg); }
}
</style>
