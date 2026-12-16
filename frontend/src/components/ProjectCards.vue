<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { projects } from '../data/projects'
import { prefersReducedMotion } from '../composables/usePipeline'
import Icon from './Icon.vue'

const root = ref(null)
let observer

const featured = projects.filter((project) => project.video || project.terminal)
const others = projects.filter((project) => !project.video && !project.terminal)

// La carte s'incline vers le curseur ; --x et --y placent aussi le reflet
function tilt(event) {
  if (event.pointerType !== 'mouse' || prefersReducedMotion()) return
  const card = event.currentTarget
  const box = card.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width
  const y = (event.clientY - box.top) / box.height
  card.style.setProperty('--x', `${x * 100}%`)
  card.style.setProperty('--y', `${y * 100}%`)
  card.style.setProperty('--rx', `${(0.5 - y) * 6}deg`)
  card.style.setProperty('--ry', `${(x - 0.5) * 6}deg`)
}
function untilt(event) {
  event.currentTarget.style.setProperty('--rx', '0deg')
  event.currentTarget.style.setProperty('--ry', '0deg')
}

onMounted(() => {
  // Les vidéos ne tournent que lorsqu'elles sont visibles
  if (prefersReducedMotion()) return
  observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.play().catch(() => {})
        else target.pause()
      }
    },
    { threshold: 0.3 },
  )
  root.value.querySelectorAll('video').forEach((video) => observer.observe(video))
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root">
    <ul class="grid gap-6 lg:grid-cols-2">
      <li v-for="project in featured" :key="project.name" data-item>
        <article class="card group flex h-full flex-col p-3" @pointermove="tilt" @pointerleave="untilt">
          <div class="relative overflow-hidden rounded-[1.6rem] bg-black sm:aspect-[16/10]" :class="project.video && 'aspect-[16/10]'">
            <video v-if="project.video" :src="project.video" :poster="project.image" :aria-label="project.alt" muted loop playsinline preload="none" class="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <!-- Sortie réelle du programme, pas une maquette -->
            <div v-else class="flex size-full flex-col overflow-hidden p-4 font-mono text-[clamp(0.58rem,1.9vw,0.78rem)] leading-relaxed sm:p-5 lg:text-[clamp(0.55rem,0.82vw,0.78rem)]">
              <p class="mb-3 flex gap-1.5" aria-hidden="true"><span v-for="n in 3" :key="n" class="size-2.5 rounded-full bg-seam" /></p>
              <p v-for="(line, i) in project.terminal" :key="i" class="line min-h-[1em] shrink-0 whitespace-pre-wrap" :class="{ 'text-run': line.startsWith('$'), 'text-pass': line.endsWith(': conforme') }" :style="{ '--i': i }">{{ line }}</p>
            </div>
          </div>

          <div class="flex flex-1 flex-col p-4 pt-5">
            <h3 class="text-2xl font-bold md:text-3xl" style="font-stretch: 112%">{{ project.name }}</h3>
            <p class="mt-1 text-sm text-mist">{{ project.context }}</p>
            <p class="mt-3 leading-relaxed">{{ project.text }}</p>
            <ul class="mt-4 flex flex-wrap gap-2">
              <li v-for="tech in project.tech" :key="tech" class="badge">{{ tech }}</li>
            </ul>
            <div class="mt-auto flex flex-wrap gap-3 pt-6">
              <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener" class="btn btn-solid"><Icon name="play" class="size-5" />Démo</a>
              <a v-if="project.code" :href="project.code" target="_blank" rel="noopener" class="btn" :class="project.demo ? 'btn-line' : 'btn-solid'"><Icon name="code" class="size-5" />Voir le code</a>
            </div>
            <p v-if="project.demoNote" class="mt-3 text-sm text-mist">{{ project.demoNote }}</p>
          </div>
        </article>
      </li>
    </ul>

    <ul class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
      <li v-for="(project, i) in others" :key="project.name" data-item :class="i < 3 ? 'lg:col-span-2' : 'lg:col-span-3'">
        <article class="card group h-full p-6" @pointermove="tilt" @pointerleave="untilt">
          <span class="blob grid size-16 place-items-center bg-seam text-pass transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
            <Icon :name="project.icon" class="size-8 transition-transform duration-500 group-hover:-rotate-12" />
          </span>
          <h3 class="mt-5 text-xl font-bold">{{ project.name }}</h3>
          <p class="mt-1 text-sm text-mist">{{ project.context }}</p>
          <p class="mt-3 leading-relaxed">{{ project.text }}</p>
          <ul class="mt-4 flex flex-wrap gap-2">
            <li v-for="tech in project.tech" :key="tech" class="badge">{{ tech }}</li>
          </ul>
        </article>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.card {
  transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
}
/* Les lignes du terminal apparaissent une à une quand la carte arrive à l'écran */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .line {
      animation: print linear both;
      animation-timeline: view();
      animation-range: entry calc(20% + var(--i) * 18%) entry calc(60% + var(--i) * 18%);
    }
  }
}
@keyframes print {
  from { opacity: 0; transform: translateX(-12px); }
}
</style>
