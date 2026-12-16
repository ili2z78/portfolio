<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { prefersReducedMotion } from '../composables/usePipeline'

// La surprise : le pied de page explose en ballons, l'écran s'allume, puis la fenêtre s'ouvre
const emit = defineEmits(['open', 'done'])
const root = ref(null)
let ctx

onMounted(() => {
  if (prefersReducedMotion()) {
    emit('open')
    emit('done')
    return
  }
  ctx = gsap.context(() => {
    gsap
      .timeline({ onComplete: () => emit('done') })
      .fromTo('[data-ball]', { x: 0, y: 0, scale: 0.3 }, {
        x: () => gsap.utils.random(-0.6, 0.6) * innerWidth,
        y: () => -gsap.utils.random(0.25, 1) * innerHeight,
        scale: () => gsap.utils.random(0.7, 2),
        rotation: () => gsap.utils.random(-720, 720),
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.012,
      })
      .fromTo('[data-light]', { scale: 0 }, { scale: 1, duration: 0.75, ease: 'power3.in' }, 0.45)
      .fromTo('[data-text] span', { autoAlpha: 0, yPercent: 120, rotation: 12 }, { autoAlpha: 1, yPercent: 0, rotation: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.03 }, 1.1)
      .add(() => emit('open'), 2.1)
      .to(root.value, { autoAlpha: 0, duration: 0.4 }, 2.2)
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
    <div data-light class="absolute bottom-0 left-1/2 size-[260vmax] origin-center -translate-x-1/2 translate-y-1/2 scale-0 rounded-full bg-run" />
    <svg v-for="n in 26" :key="n" data-ball viewBox="-17 -17 34 34" class="absolute bottom-10 left-1/2 -ml-5 size-10">
      <circle r="16" class="fill-chalk" />
      <path d="M0-7 6.600-2.200 4.100 5.700H-4.100L-6.600-2.200Z" class="fill-pitch" />
      <path d="M0-7V-16M6.600-2.200 15.200-5M4.100 5.700 9.500 13M-4.100 5.700-9.500 13M-6.600-2.200-15.200-5" class="stroke-pitch" stroke-width="1.800" />
    </svg>
    <p data-text class="display absolute inset-0 flex items-center justify-center text-[clamp(2.500rem,10vw,9rem)] text-pitch uppercase">
      <span v-for="(letter, i) in 'Lucarne !'" :key="i" class="inline-block whitespace-pre">{{ letter }}</span>
    </p>
  </div>
</template>
