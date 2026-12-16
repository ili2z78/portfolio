<script setup>
// Une case du tableau des tirs : marqué, manqué ou pas encore tiré
defineProps({
  outcome: { type: String, default: null },
  labels: { type: Array, default: () => ['à tirer', 'marqué', 'manqué'] },
})
</script>

<template>
  <svg viewBox="0 0 24 24" class="size-6 sm:size-7" fill="none" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" role="img" :aria-label="labels[!outcome ? 0 : outcome === 'goal' ? 1 : 2]">
    <circle v-if="!outcome" cx="12" cy="12" r="10" class="stroke-mist/40" stroke-width="2" />
    <template v-else-if="outcome === 'goal'"><circle cx="12" cy="12" r="11" class="fill-pass" /><path d="m7 12.500 3.400 3.400L17 9" class="stroke-pitch" /></template>
    <template v-else><circle cx="12" cy="12" r="11" fill="#e5484d" /><path d="m8 8 8 8M16 8l-8 8" class="stroke-chalk" /></template>
  </svg>
</template>
