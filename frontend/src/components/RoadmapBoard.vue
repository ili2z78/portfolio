<script setup>
import { onMounted, ref } from 'vue'
import { roadmap } from '../data/profile'
import StatusIcon from './StatusIcon.vue'

const api = ref({ status: 'running', text: "Connexion à l'API" })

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
  <ol class="mt-10 grid gap-px border border-seam bg-seam sm:grid-cols-2 lg:grid-cols-4">
    <li v-for="job in roadmap" :key="job.name" class="flex gap-3 bg-pitch p-5 md:min-h-32">
      <StatusIcon :status="job.status" class="mt-0.5 size-5" />
      <div>
        <h3 class="font-semibold" :class="job.status === 'pending' && 'text-mist'">{{ job.name }}</h3>
        <p class="mt-1 text-sm text-mist">{{ job.detail }}</p>
      </div>
    </li>
  </ol>
  <p class="mt-5 flex items-center gap-2.5 font-mono text-sm" role="status">
    <StatusIcon :status="api.status" class="size-4" />
    {{ api.text }}
  </p>
</template>
