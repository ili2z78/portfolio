import { nextTick, ref } from 'vue'

// État partagé entre le bouton du but, le terminal et les penaltys
const panel = ref(null) // null | 'terminal' | 'penaltys'
const unlocked = ref(0) // nombre de sections débloquées, dans l'ordre du pipeline

// Ferme le jeu puis descend jusqu'à la section
async function goTo(id) {
  panel.value = null
  await nextTick()
  document.getElementById(id)?.scrollIntoView()
}

export function useGames() {
  return { panel, unlocked, goTo }
}
