<script setup>
import { onMounted, ref } from 'vue'
import gsap from 'gsap'

const apiStatus = ref('connexion…')
const hero = ref(null)

onMounted(async () => {
  gsap.from(hero.value.children, { y: 30, opacity: 0, duration: 0.8, stagger: 0.15 })

  try {
    const res = await fetch('/api/health')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    apiStatus.value = (await res.json()).status
  } catch {
    apiStatus.value = 'hors ligne'
  }
})
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-slate-950 text-slate-100">
    <div ref="hero" class="px-6 text-center">
      <h1 class="text-5xl font-bold">Ilian Arichi</h1>
      <p class="mt-4 text-lg text-slate-400">Alternant DevOps · Portfolio en construction</p>
      <p class="mt-8 font-mono text-sm text-emerald-400">API : {{ apiStatus }}</p>
    </div>
  </main>
</template>
