<script setup>
import { ref } from 'vue'

// L'écran d'une grande carte : une ou plusieurs vues, choisies avec des onglets.
// Une vue = { label, lines } (sortie d'un programme) ou { label, image, size, alt, light }
// (size = [largeur, hauteur], light = image sur fond blanc)
defineProps({ views: { type: Array, required: true } })

const current = ref(0)

const colour = (line) => {
  if (line.startsWith('$') || line.startsWith('#')) return 'text-run'
  if (/^\s*\[OK\]|PASSED|: conforme$|^✓/.test(line)) return 'text-pass'
}
</script>

<template>
  <div class="flex size-full flex-col p-4 sm:p-5">
    <div class="mb-3 flex flex-wrap gap-1.5">
      <button v-for="(view, i) in views" :key="view.label" type="button" :aria-pressed="i === current" class="rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors" :class="i === current ? 'bg-chalk text-pitch' : 'bg-seam/60 text-mist hover:text-chalk'" @click="current = i">{{ view.label }}</button>
    </div>
    <!-- Les vues sont superposées : la carte garde la même hauteur d'un onglet à l'autre -->
    <div class="grid min-h-0 flex-1">
      <div v-for="(view, i) in views" :key="view.label" class="col-start-1 row-start-1 min-h-0 min-w-0" :class="i !== current && 'invisible'">
        <a v-if="view.image" :href="view.image" target="_blank" rel="noopener" title="Ouvrir en grand" class="block size-full">
          <img :src="view.image" :alt="view.alt" :width="view.size[0]" :height="view.size[1]" loading="lazy" class="size-full object-contain" :class="view.light ? 'rounded-2xl bg-white' : 'rounded-md sm:rounded-2xl'" />
        </a>
        <div v-else class="font-mono text-[clamp(0.58rem,1.9vw,0.76rem)] leading-relaxed lg:text-[clamp(0.55rem,0.8vw,0.76rem)]">
          <p v-for="(line, j) in view.lines" :key="j" class="line min-h-[1em] [overflow-wrap:anywhere] whitespace-pre-wrap" :class="colour(line)" :style="{ '--i': j }">{{ line }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Les lignes apparaissent une à une quand la carte arrive à l'écran */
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
