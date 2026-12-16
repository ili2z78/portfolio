<script setup>
import { ref } from 'vue'
import gsap from 'gsap'
import { prefersReducedMotion, usePipeline } from '../composables/usePipeline'

const { stages } = usePipeline()

const net = ref(null)
const scored = ref(false)

const W = 600
const H = 230
const STEP = 25
// Cadre du but, aux angles bien arrondis
const FRAME = `M0 ${H}V56Q0 0 56 0H${W - 56}Q${W} 0 ${W} 56V${H}`
const CENTER = { x: W / 2, y: H / 2 }

// Dessine le filet ; "push" l'enfonce autour du point d'impact
function netPath(push) {
  const bend = (x, y) => {
    const dx = x - CENTER.x
    const dy = y - CENTER.y
    const force = push * Math.exp(-(dx * dx + dy * dy) / 9000)
    return `${(x + dx * force).toFixed(1)} ${(y + dy * force).toFixed(1)}`
  }
  let d = ''
  for (let x = 0; x <= W; x += STEP) for (let y = 0; y <= H; y += 10) d += (y ? 'L' : 'M') + bend(x, y)
  for (let y = 5; y <= H; y += STEP) for (let x = 0; x <= W; x += 10) d += (x ? 'L' : 'M') + bend(x, y)
  return d
}

function score() {
  scored.value = true
  if (prefersReducedMotion()) return
  const impact = { push: 0.9 }
  const draw = () => net.value?.setAttribute('d', netPath(impact.push))
  gsap.to(impact, { push: 0, duration: 1.8, ease: 'elastic.out(1.1, 0.25)', onUpdate: draw })
}
defineExpose({ score })
</script>

<template>
  <div class="relative mx-auto mt-36 max-w-3xl md:mt-48">
    <svg :viewBox="`-8 -8 ${W + 16} ${H + 10}`" class="w-full overflow-visible" fill="none" aria-hidden="true">
      <clipPath id="goal-frame"><path :d="FRAME" /></clipPath>
      <path ref="net" clip-path="url(#goal-frame)" :d="netPath(0)" class="stroke-chalk/25" stroke-width="1" />
      <path :d="FRAME" class="stroke-chalk" stroke-width="9" stroke-linecap="round" />
      <path :d="`M-400 ${H}H${W + 400}`" class="stroke-chalk/35" stroke-width="2" />
    </svg>
    <span data-anchor="goal" class="absolute top-1/2 left-1/2" />
    <p class="mt-6 text-center font-mono text-sm transition-opacity duration-500" :class="scored ? 'text-pass opacity-100' : 'opacity-0'">
      But ! Pipeline passé, {{ stages.length }} jobs sur {{ stages.length }}.
    </p>
  </div>
</template>
