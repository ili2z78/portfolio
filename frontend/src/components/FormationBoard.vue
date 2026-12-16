<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { bench, lines, players, warmingUp } from '../data/skills'
import { prefersReducedMotion } from '../composables/usePipeline'

// compact : la version bonus des penaltys, dans une fenêtre étroite
const props = defineProps({ compact: Boolean })

gsap.registerPlugin(ScrollTrigger)

const root = ref(null)
const selected = ref(players[0])
let ctx

onMounted(() => {
  if (prefersReducedMotion()) return
  ctx = gsap.context(() => {
    // Les joueurs entrent un par un, du gardien à l'attaque
    gsap.from(gsap.utils.toArray('[data-player]').reverse(), {
      autoAlpha: 0,
      scale: 0.3,
      y: 60,
      duration: 0.7,
      ease: 'back.out(1.6)',
      stagger: 0.08,
      scrollTrigger: props.compact ? null : { trigger: root.value, start: 'top 70%', once: true },
    })
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" :class="{ compact }">
    <!-- Grand écran : on attaque vers la droite. Mobile : vers le haut -->
    <div class="field relative aspect-[10/15] overflow-hidden rounded-[2.5rem] md:aspect-[16/10]">
      <svg viewBox="0 0 160 100" preserveAspectRatio="none" class="absolute inset-0 hidden size-full stroke-chalk/30 md:block" fill="none" aria-hidden="true">
        <g stroke-width="2">
          <rect x="4" y="5" width="152" height="90" rx="8" vector-effect="non-scaling-stroke" />
          <path d="M80 5v90M4 26h15q5 0 5 5v38q0 5-5 5H4M156 26h-15q-5 0-5 5v38q0 5 5 5h15" vector-effect="non-scaling-stroke" />
          <circle cx="80" cy="50" r="13" vector-effect="non-scaling-stroke" />
        </g>
      </svg>
      <svg viewBox="0 0 100 150" preserveAspectRatio="none" class="absolute inset-0 size-full stroke-chalk/30 md:hidden" fill="none" aria-hidden="true">
        <g stroke-width="2">
          <rect x="4" y="4" width="92" height="142" rx="8" vector-effect="non-scaling-stroke" />
          <path d="M4 75h92M26 4v14q0 5 5 5h38q5 0 5-5V4M26 146v-14q0-5 5-5h38q5 0 5 5v14" vector-effect="non-scaling-stroke" />
          <circle cx="50" cy="75" r="13" vector-effect="non-scaling-stroke" />
        </g>
      </svg>

      <ul>
        <li v-for="player in players" :key="player.name" class="spot" :style="{ '--x': player.x, '--y': player.y }">
          <div data-player>
            <button type="button" class="player" :class="[player.line, { active: selected === player }]" :aria-pressed="selected === player" @click="selected = player">
              <svg viewBox="0 0 64 60" class="shirt" aria-hidden="true">
                <path d="M22 5q10 8 20 0l12 5q4 2 5 6l3 11q1 4-3 5l-8 2v17q0 5-5 5H18q-5 0-5-5V34l-8-2q-4-1-3-5l3-11q1-4 5-6Z" />
                <text x="32" y="40" text-anchor="middle">{{ player.number }}</text>
              </svg>
              <span class="name">{{ player.name }}</span>
            </button>
          </div>
        </li>
      </ul>

      <!-- Le ballon est passé au joueur choisi -->
      <svg viewBox="-16 -16 32 32" class="spot ball" :style="{ '--x': selected.x, '--y': selected.y }" aria-hidden="true">
        <circle r="15" class="fill-chalk" />
        <path d="M0-6 5.7-1.9 3.5 4.9H-3.5L-5.7-1.9Z" class="fill-pitch" />
        <path d="M0-6V-15M5.7-1.9 14.3-4.6M3.5 4.9 8.8 12.1M-3.5 4.9-8.8 12.1M-5.7-1.9-14.3-4.6" class="stroke-pitch" stroke-width="1.8" />
      </svg>
    </div>

    <div class="mt-5 min-h-32 rounded-[2rem] bg-leaf p-6 md:min-h-0 md:px-8" aria-live="polite">
      <p class="text-sm text-mist">{{ lines[selected.line] }}</p>
      <p class="mt-1 text-lg leading-relaxed"><strong class="font-bold">{{ selected.name }}.</strong> {{ selected.detail }}</p>
    </div>

    <dl v-if="!compact" class="mt-8 grid gap-6 md:grid-cols-[2fr_1fr]">
      <div>
        <dt class="text-mist">Sur le banc, prêts à entrer</dt>
        <dd class="mt-3"><ul class="flex flex-wrap gap-2"><li v-for="item in bench" :key="item" class="rounded-full bg-seam px-4 py-2 font-semibold">{{ item }}</li></ul></dd>
      </div>
      <div>
        <dt class="text-mist">À l'échauffement, pour déployer ce site</dt>
        <dd class="mt-3"><ul class="flex flex-wrap gap-2"><li v-for="item in warmingUp" :key="item" class="rounded-full border-[1.5px] border-mist/40 px-4 py-2 font-semibold text-mist">{{ item }}</li></ul></dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
/* Bandes de tonte, dans le sens du jeu */
.field {
  background: repeating-linear-gradient(0deg, #1b5a3f 0 10%, #1f6547 10% 20%);
}
.spot {
  position: absolute;
  left: calc(var(--y) * 1%);
  top: calc((100 - var(--x)) * 1%);
  translate: -50% -50%;
}
@media (width >= 48rem) {
  .field {
    background: repeating-linear-gradient(90deg, #1b5a3f 0 10%, #1f6547 10% 20%);
  }
  .spot {
    left: calc(var(--x) * 1%);
    top: calc(var(--y) * 1%);
  }
}

.player {
  --shirt: var(--color-chalk);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  border-radius: 1.5rem;
  cursor: pointer;
  transition: transform 0.35s cubic-bezier(0.2, 0.9, 0.2, 1);
}
.attack { --shirt: var(--color-run); }
.midfield { --shirt: var(--color-pass); }
.keeper { --shirt: #8fd0f0; }
.player:hover,
.player.active {
  transform: translateY(-6px) scale(1.1);
}
.shirt {
  width: clamp(2.6rem, 5.2vw, 4.25rem);
  fill: var(--shirt);
  filter: drop-shadow(0 6px 6px rgb(0 0 0 / 0.3));
}
.shirt text {
  fill: var(--color-pitch);
  font-size: 24px;
  font-weight: 850;
}
.name {
  border-radius: 999px;
  background: var(--color-pitch);
  padding: 0.2rem 0.7rem;
  font-size: clamp(0.75rem, 1.3vw, 1rem);
  font-weight: 650;
  white-space: nowrap;
}
.active .name {
  background: var(--color-chalk);
  color: var(--color-pitch);
}

.compact .shirt {
  width: clamp(2.4rem, 5.2vw, 3.2rem);
}
.compact .name {
  font-size: 0.75rem;
}

.ball {
  width: clamp(1.1rem, 2vw, 1.6rem);
  margin: -0.4rem 0 0 clamp(1.6rem, 3.2vw, 2.6rem);
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  .ball {
    transition: left 0.6s cubic-bezier(0.3, 0.8, 0.3, 1), top 0.6s cubic-bezier(0.3, 0.8, 0.3, 1);
  }
}
</style>
