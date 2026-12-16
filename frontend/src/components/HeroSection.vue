<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { profile } from '../data/profile'
import { useGames } from '../composables/useGames'
import { prefersReducedMotion } from '../composables/usePipeline'
import Icon from './Icon.vue'

const { panel } = useGames()
const root = ref(null)
const words = [profile.firstName, profile.lastName]
let ctx
let setters = []

// Les lettres proches du curseur s'élargissent, les autres se resserrent
function onMove(event) {
  if (event.pointerType !== 'mouse') return
  for (const { el, to } of setters) {
    const box = el.getBoundingClientRect()
    const distance = Math.hypot(event.clientX - (box.left + box.width / 2), event.clientY - (box.top + box.height / 2))
    to(gsap.utils.clamp(70, 125, 125 - distance / 9))
  }
}
const onLeave = () => setters.forEach(({ to }) => to(112))

onMounted(() => {
  if (prefersReducedMotion()) return
  ctx = gsap.context(() => {
    const letters = gsap.utils.toArray('[data-letter]')
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from(letters, { yPercent: 110, duration: 1, stagger: 0.04 })
      .from(letters, { '--w': 62, duration: 1.4, stagger: 0.04 }, 0.1)
      .from('[data-intro]', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.6)
      .from('[data-chalk]', { strokeDashoffset: 1, duration: 1.6, ease: 'power2.inOut' }, 0.2)
      .add(() => {
        setters = letters.map((el) => ({ el, to: gsap.quickTo(el, '--w', { duration: 0.5, ease: 'power3' }) }))
      })
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section id="accueil" ref="root" class="relative mx-auto flex min-h-svh max-w-7xl flex-col justify-between gap-10 px-5 pt-24 pb-10 md:px-10" @pointermove="onMove" @pointerleave="onLeave">
    <h1 class="relative z-10 text-[clamp(3.6rem,min(19vw,31svh),16rem)]" :aria-label="words.join(' ')">
      <span v-for="word in words" :key="word" aria-hidden="true" class="flex overflow-hidden pb-[0.04em] uppercase">
        <span v-for="(letter, i) in word" :key="i" data-letter class="display inline-block" style="line-height: 0.86">{{ letter }}</span>
      </span>
    </h1>

    <div data-shape class="blob pointer-events-none absolute right-[4%] -bottom-10 -z-10 aspect-square w-[min(34rem,90vw)] bg-turf" aria-hidden="true" />

    <div class="grid items-end gap-8 md:grid-cols-[1.4fr_1fr]">
      <div class="relative z-10 max-w-xl">
        <p data-intro class="text-2xl leading-snug font-semibold text-balance md:text-3xl">{{ profile.tagline }}</p>
        <p data-intro class="mt-4 leading-relaxed text-mist">{{ profile.intro }}</p>
        <div data-intro class="mt-7 flex flex-wrap gap-3">
          <a href="#profil" class="btn btn-solid">Lancer le pipeline</a>
          <a href="#contact" class="btn btn-line">Me contacter</a>
          <button type="button" class="btn group bg-run text-pitch hover:bg-chalk" @click="panel = 'penaltys'"><Icon name="ball" class="size-6 transition-transform duration-500 group-hover:rotate-180" />Tirer un penalty</button>
        </div>
      </div>

      <!-- Rond central : point de départ du ballon -->
      <div class="relative mx-auto size-40 md:size-60">
        <svg viewBox="0 0 200 200" class="size-full overflow-visible" fill="none" aria-hidden="true">
          <circle data-chalk cx="100" cy="100" r="98" pathLength="1" stroke-dasharray="1" class="stroke-chalk/35" stroke-width="2" />
        </svg>
        <span data-anchor="start" class="absolute top-1/2 left-1/2" />
      </div>
    </div>
  </section>
</template>
