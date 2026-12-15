<script setup>
import { experiences } from '../data/profile'
</script>

<template>
  <ol class="border-t border-seam">
    <!-- L'index sert de clé : Oliphant apparaît deux fois -->
    <li v-for="(xp, i) in experiences" :key="i" data-item class="grid gap-x-8 gap-y-3 border-b border-seam py-6 md:grid-cols-[1fr_1.3fr] md:items-baseline md:py-8">
      <div>
        <h3 class="text-2xl font-bold md:text-4xl" style="font-stretch: 112%">{{ xp.place }}</h3>
        <p class="mt-1 text-mist md:mt-2">{{ xp.city }}</p>
        <p v-if="xp.dates" :class="xp.current ? 'text-run' : 'text-mist'">{{ xp.dates }}</p>
      </div>
      <div>
        <p class="text-lg font-semibold">{{ xp.role }}</p>
        <p class="mt-2 max-w-prose leading-relaxed text-mist">{{ xp.detail }}</p>
        <p v-if="xp.tech.length" class="mt-2">{{ xp.tech.join(', ') }}</p>
      </div>
    </li>
  </ol>
</template>
