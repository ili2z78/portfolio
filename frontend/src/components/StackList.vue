<script setup>
import { stack } from '../data/profile'
</script>

<template>
  <dl class="space-y-10 md:space-y-14">
    <div v-for="group in stack" :key="group.label" data-item>
      <dt class="text-mist">{{ group.label }}</dt>
      <dd class="mt-2">
        <ul class="flex flex-wrap gap-x-7 gap-y-1">
          <li v-for="item in group.items" :key="item" class="tech text-3xl font-bold md:text-5xl md:leading-tight">{{ item }}</li>
        </ul>
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.tech {
  font-stretch: 90%;
  transition: font-stretch 0.35s ease-out, color 0.2s;
}
.tech:hover {
  font-stretch: 118%;
  color: var(--color-run);
}
</style>
