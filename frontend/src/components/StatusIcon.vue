<script setup>
import { statusLabels } from '../composables/usePipeline'

defineProps({ status: { type: String, required: true } })
</script>

<template>
  <svg viewBox="0 0 24 24" class="shrink-0" role="img" :aria-label="statusLabels[status]">
    <template v-if="status === 'passed'">
      <circle cx="12" cy="12" r="11" class="fill-pass" />
      <path d="m7 12.5 3.4 3.4L17 9" class="stroke-pitch" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
    </template>
    <template v-else-if="status === 'running'">
      <circle cx="12" cy="12" r="10" class="fill-pitch stroke-run/30" stroke-width="2.5" />
      <path d="M12 2a10 10 0 0 1 10 10" class="origin-center stroke-run motion-safe:animate-spin" fill="none" stroke-width="2.5" stroke-linecap="round" />
    </template>
    <circle v-else cx="12" cy="12" r="10" class="fill-pitch stroke-mist/60" stroke-width="2" stroke-dasharray="3 3.3" />
  </svg>
</template>
