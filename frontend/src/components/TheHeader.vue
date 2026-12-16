<script setup>
import { computed } from 'vue'
import { useGames } from '../composables/useGames'
import { usePipeline } from '../composables/usePipeline'
import Icon from './Icon.vue'
import StatusIcon from './StatusIcon.vue'

const { stages, statuses } = usePipeline()
const { panel } = useGames()

// Sur mobile on n'affiche que le job en cours
const current = computed(
  () => stages.find((s) => statuses[s.id] === 'running') ?? stages.findLast((s) => statuses[s.id] === 'passed') ?? stages[0],
)
</script>

<template>
  <header class="fixed inset-x-3 top-3 z-30 mx-auto max-w-5xl rounded-full border border-chalk/10 bg-pitch/75 shadow-lg shadow-black/30 backdrop-blur-xl">
    <nav aria-label="Sections" class="flex h-14 items-center justify-between pr-3 pl-6">
      <a href="#accueil" class="py-2 font-bold">Ilian Arichi</a>
      <ul class="hidden items-center lg:flex">
        <li v-for="(stage, i) in stages" :key="stage.id" class="flex items-center">
          <span v-if="i" class="h-px w-4 bg-seam" />
          <a :href="`#${stage.id}`" class="flex items-center gap-2 rounded-full px-3 py-2 text-sm transition-colors hover:bg-chalk/10 hover:text-chalk" :class="statuses[stage.id] === 'pending' ? 'text-mist' : 'text-chalk'">
            <StatusIcon :status="statuses[stage.id]" class="size-4" />
            {{ stage.name }}
          </a>
        </li>
      </ul>
      <div class="flex items-center gap-1">
        <a :href="`#${current.id}`" class="flex items-center gap-2 rounded-full px-3 py-2 text-sm lg:hidden">
          <StatusIcon :status="statuses[current.id]" class="size-4" />
          {{ current.name }}
        </a>
        <!-- L'entrée du terminal pour le mobile et les claviers sans ² -->
        <button type="button" class="group relative grid size-11 place-items-center rounded-full text-mist/70 transition-colors hover:bg-chalk/10 hover:text-run" aria-label="Ouvrir le terminal" @click="panel = 'terminal'">
          <Icon name="terminal" class="size-5" />
          <span class="pointer-events-none absolute top-full right-0 mt-3 rounded-full bg-chalk px-4 py-2 text-sm font-semibold whitespace-nowrap text-pitch opacity-0 shadow-lg shadow-black/30 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">ne clique pas ici…</span>
        </button>
      </div>
    </nav>
  </header>
</template>
