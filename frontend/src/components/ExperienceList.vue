<script setup>
import { experiences } from '../data/profile'
</script>

<template>
  <ol class="space-y-4">
    <!-- L'index sert de clé : Oliphant apparaît deux fois -->
    <li v-for="(xp, i) in experiences" :key="i" data-item>
      <div class="xp grid gap-x-8 gap-y-3 rounded-[2rem] bg-leaf p-6 md:grid-cols-[1fr_1.3fr] md:items-baseline md:p-8">
        <div>
          <h3 class="text-2xl font-bold md:text-4xl" style="font-stretch: 112%">{{ xp.place }}</h3>
          <p class="mt-1 text-mist md:mt-2">{{ xp.city }}</p>
          <p v-if="xp.dates" :class="xp.current ? 'text-run' : 'text-mist'">{{ xp.dates }}</p>
        </div>
        <div>
          <p class="text-lg font-semibold">{{ xp.role }}</p>
          <p class="mt-2 max-w-prose leading-relaxed text-mist">{{ xp.detail }}</p>
          <ul v-if="xp.tech.length" class="mt-4 flex flex-wrap gap-2">
            <li v-for="tech in xp.tech" :key="tech" class="badge">{{ tech }}</li>
          </ul>
        </div>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.xp {
  transition: transform 0.35s ease-out, background-color 0.25s;
}
.xp:hover {
  transform: translateX(10px);
  background: var(--color-seam);
}
</style>
