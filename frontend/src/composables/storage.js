// localStorage peut être bloqué (navigation privée, cookies refusés) ou contenir n'importe quoi.
// Dans ce cas le jeu marche quand même, sans mémoire d'une visite à l'autre.
export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Rien à faire : la progression vaut pour cette visite seulement
  }
}
