<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useGames } from '../composables/useGames'
import Icon from './Icon.vue'

// <dialog> natif : le navigateur gère Échap, le focus et le fond inactif
defineProps({
  title: { type: String, required: true },
  game: Boolean, // un jeu : bouton pour revenir au menu
})
const emit = defineEmits(['close'])
const { panel } = useGames()

const dialog = ref(null)
let leaving = false
const onClose = () => !leaving && emit('close')

onMounted(() => dialog.value.showModal())
onBeforeUnmount(() => {
  leaving = true
  dialog.value.close() // rend le focus au bouton d'origine
})
</script>

<template>
  <dialog ref="dialog" :aria-label="title" class="panel m-auto max-h-[calc(100svh-1.5rem)] w-[min(46rem,calc(100vw-1.5rem))] max-w-none overflow-y-auto overscroll-contain rounded-[2rem] border border-chalk/10 bg-pitch p-0 text-chalk shadow-[0_24px_80px_-12px_rgb(0_0_0/0.8)] backdrop:bg-black/60 backdrop:backdrop-blur-sm" @close="onClose" @click.self="dialog.close()">
    <div class="p-4 sm:p-6">
      <header class="mb-3 flex items-center justify-between gap-3">
        <h2 class="mr-auto pl-2 text-xl font-bold">{{ title }}</h2>
        <button v-if="game" type="button" class="flex items-center gap-2 rounded-full px-3 py-2.5 text-sm whitespace-nowrap font-semibold text-mist transition-colors hover:bg-chalk/10 hover:text-chalk" @click="panel = 'jeux'"><Icon name="gamepad" class="size-5" /><span class="max-sm:capitalize"><span class="max-sm:sr-only">Tous les </span>jeux</span></button>
        <button type="button" class="grid size-11 shrink-0 place-items-center rounded-full text-mist transition-colors hover:bg-chalk/10 hover:text-chalk" aria-label="Fermer" @click="dialog.close()"><Icon name="close" class="size-5" /></button>
      </header>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .panel {
    animation: arrive 0.35s cubic-bezier(0.2, 0.9, 0.2, 1);
  }
}
@keyframes arrive {
  from { opacity: 0; transform: translateY(24px) scale(0.95); }
}
</style>
