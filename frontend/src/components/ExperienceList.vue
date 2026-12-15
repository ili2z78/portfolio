<script setup>
import { experiences } from '../data/profile'
</script>

<template>
  <ol class="border-t border-seam">
    <li v-for="xp in experiences" :key="xp.place" data-item class="grid gap-x-8 gap-y-2 border-b border-seam py-6 md:grid-cols-[1fr_1.3fr] md:items-baseline md:py-8">
      <h3 class="text-2xl font-bold md:text-4xl" style="font-stretch: 112%">{{ xp.place }}</h3>
      <div>
        <p class="text-lg">
          {{ xp.role }}
          <span v-if="xp.current" class="ml-1 text-sm whitespace-nowrap text-run">en cours</span>
        </p>
        <p v-if="xp.tech.length" class="mt-1 text-mist">{{ xp.tech.join(', ') }}</p>
      </div>
    </li>
  </ol>
</template>
