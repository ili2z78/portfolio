import { reactive } from 'vue'
import { stages } from '../data/profile'

// État partagé : PipelineLine l'écrit, le header et les sections le lisent.
const statuses = reactive(Object.fromEntries(stages.map((s) => [s.id, 'pending'])))

export const statusLabels = { pending: 'en attente', running: 'en cours', passed: 'passé' }

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function usePipeline() {
  return { stages, statuses }
}
