<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion, usePipeline } from '../composables/usePipeline'
import RiddleMark from './RiddleMark.vue'
import StatusIcon from './StatusIcon.vue'

const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  right: Boolean, // la ligne passe à droite du contenu (grand écran)
  reveal: { type: String, default: 'rise' }, // rise | slide | pop : arrivée des [data-item]
})

defineEmits(['riddle'])

gsap.registerPlugin(ScrollTrigger)

const { statuses } = usePipeline()
const root = ref(null)
let ctx

const reveals = {
  rise: { y: 70, scale: 0.94, duration: 0.9, ease: 'power3.out' },
  slide: { x: (i) => (i % 2 ? 90 : -90), duration: 0.9, ease: 'power3.out' },
  pop: { scale: 0.6, duration: 0.7, ease: 'back.out(1.7)' },
}

onMounted(() => {
  if (prefersReducedMotion()) return
  ctx = gsap.context(() => {
    // Le titre s'élargit en entrant dans l'écran
    gsap.from('[data-title]', {
      '--w': 62,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top 95%', end: 'top 35%', scrub: 0.5 },
    })
    // La forme de fond tourne lentement avec le scroll
    gsap.fromTo('[data-shape]', { rotate: -25 }, {
      rotate: 35,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top bottom', end: 'bottom top', scrub: 1 },
    })
    // Les mots du texte s'allument à la lecture
    const words = gsap.utils.toArray('[data-word]')
    if (words.length) {
      gsap.from(words, { opacity: 0.4, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: words[0], start: 'top 85%', end: '+=320', scrub: 0.4 } })
    }
    // Chaque élément arrive quand lui-même entre dans l'écran
    const items = gsap.utils.toArray('[data-item]')
    if (items.length) {
      gsap.set(items, { autoAlpha: 0 })
      ScrollTrigger.batch(items, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.set(batch, { autoAlpha: 1 })
          gsap.from(batch, { autoAlpha: 0, stagger: 0.1, clearProps: 'transform', ...reveals[props.reveal] })
        },
      })
    }
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section :id="id" ref="root" class="relative mx-auto my-40 max-w-7xl scroll-mt-28 px-5 md:my-64 md:px-10" :aria-labelledby="`${id}-titre`">
    <div data-shape class="blob pointer-events-none absolute -top-24 -z-10 aspect-square w-[min(44rem,95vw)] bg-turf" :class="right ? '-left-24' : '-right-24'" aria-hidden="true" />
    <div class="grid grid-cols-[2rem_1fr] gap-x-5 md:gap-x-14" :class="right ? 'md:grid-cols-[1fr_3rem]' : 'md:grid-cols-[3rem_1fr]'">
      <!-- Couloir de la ligne : une ancre en haut, une en bas -->
      <div class="relative" :class="right && 'md:order-2'">
        <StatusIcon :status="statuses[id]" class="absolute top-1 left-1/2 z-10 size-8 -translate-x-1/2 md:size-11" />
        <span :data-anchor="`${id}:top`" class="absolute top-5 left-1/2 md:top-6" />
        <RiddleMark :id="id" @open="$emit('riddle', $event)" />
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
