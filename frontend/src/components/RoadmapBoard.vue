<script setup>
import { onMounted, ref } from 'vue'
import { roadmap } from '../data/profile'
import Icon from './Icon.vue'
import StatusIcon from './StatusIcon.vue'

const labels = { passed: 'Terminé', running: 'En cours', pending: 'À venir' }
const api = ref({ status: 'pending', text: "Connexion à l'API" })

onMounted(async () => {
  try {
    const res = await fetch('/api/health')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    await res.json()
    api.value = { status: 'passed', text: "L'API Express répond" }
  } catch {
    api.value = { status: 'pending', text: "L'API est hors ligne" }
  }
})
</script>

<template>
  <p class="max-w-2xl text-lg leading-relaxed text-mist">
    Un front Vue, une API Express, et bientôt un vrai serveur avec déploiement automatique. Voici où en est la construction.
  </p>
  <ol class="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <li v-for="step in roadmap" :key="step.name" data-item>
      <!-- Seule l'étape en cours bouge : les suivantes sont fixes et grisées -->
      <div class="flex h-full items-center gap-4 rounded-[1.75rem] p-4" :class="{ 'bg-seam/70': step.status === 'passed', 'current bg-run text-pitch': step.status === 'running', 'bg-leaf/55 text-mist': step.status === 'pending' }">
        <span class="blob grid size-13 shrink-0 place-items-center" :class="{ 'bg-pass text-pitch': step.status === 'passed', 'bg-pitch text-run': step.status === 'running', 'bg-seam/50': step.status === 'pending' }">
          <Icon :name="step.icon" class="size-6" />
        </span>
        <div class="min-w-0">
          <h3 class="font-bold">{{ step.name }}</h3>
          <p class="text-sm" :class="step.status === 'passed' && 'text-mist'">{{ step.detail }}</p>
          <p class="mt-1 text-sm font-semibold">{{ labels[step.status] }}</p>
        </div>
      </div>
    </li>
  </ol>
  <p class="mt-6 inline-flex items-center gap-2.5 rounded-full bg-leaf px-5 py-3 text-sm" role="status">
    <StatusIcon :status="api.status" class="size-4" aria-hidden="true" />
    {{ api.text }}
  </p>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .current {
    animation: breathe 2.6s infinite ease-in-out;
  }
}
@keyframes breathe {
  50% { box-shadow: 0 0 0 10px color-mix(in srgb, var(--color-run) 16%, transparent); }
}
</style>
