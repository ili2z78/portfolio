<script setup>
import { stack } from '../data/profile'
</script>

<template>
  <dl class="space-y-10 md:space-y-12">
    <div v-for="group in stack" :key="group.label">
      <dt class="text-mist">{{ group.label }}</dt>
      <dd class="mt-4">
        <ul class="flex flex-wrap gap-3 md:gap-4">
          <li v-for="item in group.items" :key="item" data-item>
            <span class="tech block rounded-full bg-seam px-6 py-3 text-xl font-bold md:px-8 md:py-4 md:text-3xl">{{ item }}</span>
          </li>
        </ul>
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.tech {
  font-stretch: 95%;
  transition: font-stretch 0.35s ease-out, transform 0.35s ease-out, background-color 0.2s, color 0.2s;
}
.tech:hover {
  font-stretch: 115%;
  transform: translateY(-4px) rotate(-2deg);
  background: var(--color-run);
  color: var(--color-pitch);
}
</style>
