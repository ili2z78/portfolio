<script setup>
import { ref } from 'vue'
import gsap from 'gsap'
import { netPath } from '../composables/net'
import { useGames } from '../composables/useGames'
import { prefersReducedMotion, usePipeline } from '../composables/usePipeline'
import Icon from './Icon.vue'

const { stages } = usePipeline()
const { panel } = useGames()

const net = ref(null)
const scored = ref(false)

const W = 600
const H = 230
const STEP = 25
// Cadre du but, aux angles bien arrondis
const FRAME = `M0 ${H}V56Q0 0 56 0H${W - 56}Q${W} 0 ${W} 56V${H}`
const CENTER = { x: W / 2, y: H / 2 }

const draw = (push) => netPath({ width: W, height: H, step: STEP, impact: CENTER, push })

function score() {
  scored.value = true
  if (prefersReducedMotion()) return
  const impact = { push: 0.9 }
  gsap.to(impact, { push: 0, duration: 1.8, ease: 'elastic.out(1.1, 0.25)', onUpdate: () => net.value?.setAttribute('d', draw(impact.push)) })
}
defineExpose({ score })
</script>

<template>
  <div class="relative mx-auto mt-36 max-w-3xl md:mt-48">
    <svg :viewBox="`-8 -8 ${W + 16} ${H + 10}`" class="w-full overflow-visible" fill="none" aria-hidden="true">
      <clipPath id="goal-frame"><path :d="FRAME" /></clipPath>
      <path ref="net" clip-path="url(#goal-frame)" :d="draw(0)" class="stroke-chalk/25" stroke-width="1" />
      <path :d="FRAME" class="stroke-chalk" stroke-width="9" stroke-linecap="round" />
      <path :d="`M-400 ${H}H${W + 400}`" class="stroke-chalk/35" stroke-width="2" />
    </svg>
    <span data-anchor="goal" class="absolute top-1/2 left-1/2" />
    <p class="mt-6 text-center font-mono text-sm transition-opacity duration-500" :class="scored ? 'text-pass opacity-100' : 'opacity-0'">
      But ! Pipeline passé, {{ stages.length }} jobs sur {{ stages.length }}.
    </p>
    <div class="relative z-10 mt-6 flex justify-center">
      <button type="button" class="btn btn-solid" @click="panel = 'penaltys'"><Icon name="ball" class="size-5" />Tirer les penaltys</button>
    </div>
  </div>
</template>
