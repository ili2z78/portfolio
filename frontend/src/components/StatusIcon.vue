<script setup>
import { statusLabels } from '../composables/usePipeline'

defineProps({ status: { type: String, required: true } })
</script>

<template>
  <svg viewBox="0 0 24 24" class="shrink-0 overflow-visible" role="img" :aria-label="statusLabels[status]">
    <template v-if="status === 'passed'">
      <circle cx="12" cy="12" r="11" class="fill-pass" />
      <path d="m7 12.5 3.4 3.4L17 9" class="stroke-pitch" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
    </template>
    <template v-else-if="status === 'running'">
      <circle cx="12" cy="12" r="11" class="halo fill-run/40" />
      <circle cx="12" cy="12" r="8" class="fill-run" />
    </template>
    <!-- À venir : un point plein et immobile -->
    <template v-else>
      <circle cx="12" cy="12" r="11" class="fill-pitch" />
      <circle cx="12" cy="12" r="8" class="fill-[#4a6356]" />
    </template>
  </svg>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .halo {
    transform-origin: 12px 12px;
    animation: halo 2.4s infinite ease-in-out;
  }
}
@keyframes halo {
  50% { transform: scale(1.35); opacity: 0.35; }
}
</style>
