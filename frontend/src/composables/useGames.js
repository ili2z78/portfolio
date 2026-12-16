import { nextTick, ref } from 'vue'

// Fenêtre ouverte, partagée entre les boutons du site et les fenêtres elles-mêmes
const panel = ref(null) // null | 'jeux' | 'terminal' | 'penaltys' | 'match' | 'quiz' | 'pipeline'

// Ferme la fenêtre puis descend jusqu'à la section
async function goTo(id) {
  panel.value = null
  await nextTick()
  document.getElementById(id)?.scrollIntoView()
}

export function useGames() {
  return { panel, goTo }
}
