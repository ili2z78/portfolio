import { nextTick, ref, watch } from 'vue'
import { levels } from '../data/penaltys'
import { load, save } from './storage'

const KEY = 'portfolio-penaltys'
const saved = load(KEY, 0)

// État partagé entre les boutons du site, le terminal et les jeux
const panel = ref(null) // null | 'terminal' | 'penaltys' | 'pipeline'
const cleared = ref(Number.isInteger(saved) ? Math.min(Math.max(saved, 0), levels.length) : 0) // niveaux de penaltys réussis
watch(cleared, (value) => save(KEY, value))

// Ferme le jeu puis descend jusqu'à la section
async function goTo(id) {
  panel.value = null
  await nextTick()
  document.getElementById(id)?.scrollIntoView()
}

export function useGames() {
  return { panel, cleared, goTo }
}
