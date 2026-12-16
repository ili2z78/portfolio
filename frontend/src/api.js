// Adresse du back. Vide en local : Vite ou Caddy redirigent /api vers lui.
const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export const apiUrl = (path) => API + path

// En ligne, le back gratuit s'endort après 15 minutes sans visite et met environ
// une minute à revenir. On l'appelle dès l'ouverture de la page, et on insiste.
const TRIES = API ? 20 : 1
const PAUSE = 4000

let waking = null

async function knock() {
  for (let i = 0; i < TRIES; i++) {
    if (i) await new Promise((resolve) => setTimeout(resolve, PAUSE))
    try {
      if ((await fetch(apiUrl('/api/health'))).ok) return true
    } catch {
      // pas encore réveillé : on réessaie
    }
  }
  waking = null // échec : le prochain appel retentera
  return false
}

// Un seul réveil partagé par toute la page. Donne true quand le back répond.
export const wakeUp = () => (waking ??= knock())
