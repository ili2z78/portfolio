<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion, usePipeline } from '../composables/usePipeline'
import StatusIcon from './StatusIcon.vue'

defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  right: Boolean, // la ligne passe à droite du contenu (grand écran)
})

gsap.registerPlugin(ScrollTrigger)

const { statuses } = usePipeline()
const root = ref(null)
let ctx

onMounted(() => {
  if (prefersReducedMotion()) return
  ctx = gsap.context(() => {
    // Le titre s'élargit en entrant dans l'écran
    gsap.from('[data-title]', {
      '--w': 62,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top 95%', end: 'top 35%', scrub: 0.5 },
    })
    const items = gsap.utils.toArray('[data-item]')
    if (items.length) {
      gsap.from(items, {
        y: 36,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: items[0], start: 'top 85%' },
      })
    }
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section :id="id" ref="root" class="relative mx-auto my-40 max-w-7xl scroll-mt-28 px-5 md:my-64 md:px-10" :aria-labelledby="`${id}-titre`">
    <div class="grid grid-cols-[2rem_1fr] gap-x-5 md:gap-x-14" :class="right ? 'md:grid-cols-[1fr_3rem]' : 'md:grid-cols-[3rem_1fr]'">
      <!-- Couloir de la ligne : une ancre en haut, une en bas -->
      <div class="relative" :class="right && 'md:order-2'">
        <StatusIcon :status="statuses[id]" class="absolute top-1 left-1/2 z-10 size-8 -translate-x-1/2 md:size-11" />
        <span :data-anchor="`${id}:top`" class="absolute top-5 left-1/2 md:top-6" />
        <span :data-anchor="`${id}:bottom`" class="absolute bottom-0 left-1/2" />
      </div>
      <div class="relative z-10 min-w-0">
        <!-- Le 1er span, invisible, réserve la hauteur finale : la page ne bouge pas pendant l'animation -->
        <h2 :id="`${id}-titre`" class="relative text-[clamp(2.1rem,6vw,5rem)] text-balance">
          <span class="display invisible block" aria-hidden="true">{{ title }}</span>
          <span data-title class="display absolute inset-0 block">{{ title }}</span>
        </h2>
        <div class="mt-8 md:mt-12"><slot /></div>
      </div>
    </div>
    <slot name="after" />
  </section>
</template>
