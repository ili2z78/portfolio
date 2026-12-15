<script setup>
import { computed } from 'vue'
import { usePipeline } from '../composables/usePipeline'
import StatusIcon from './StatusIcon.vue'

const { stages, statuses } = usePipeline()

// Sur mobile on n'affiche que le job en cours
const current = computed(
  () => stages.find((s) => statuses[s.id] === 'running') ?? stages.findLast((s) => statuses[s.id] === 'passed') ?? stages[0],
)
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-30 border-b border-seam bg-pitch/90 backdrop-blur-sm">
    <nav aria-label="Sections" class="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 md:px-10">
      <a href="#accueil" class="py-2 font-bold">Ilian Arichi</a>
      <ul class="hidden items-center md:flex">
        <li v-for="(stage, i) in stages" :key="stage.id" class="flex items-center">
          <span v-if="i" class="h-px w-5 bg-seam lg:w-9" />
          <a :href="`#${stage.id}`" class="flex items-center gap-2 px-2 py-2 text-sm transition-colors hover:text-chalk" :class="statuses[stage.id] === 'pending' ? 'text-mist' : 'text-chalk'">
            <StatusIcon :status="statuses[stage.id]" class="size-4" />
            {{ stage.name }}
          </a>
        </li>
      </ul>
      <a :href="`#${current.id}`" class="flex items-center gap-2 py-2 text-sm md:hidden">
        <StatusIcon :status="statuses[current.id]" class="size-4" />
        {{ current.name }}
      </a>
    </nav>
  </header>
</template>
