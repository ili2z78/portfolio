// Réglages des penaltys. Distances dans le dessin du jeu (600 x 400), durées en secondes.
//   delay   temps de réaction du gardien        speed  vitesse du plongeon, par seconde
//   read    chance qu'il parte du bon côté       habit  la même, si on tire deux fois de suite au même endroit
//   drift   déviation maximale, au hasard        wind   vent maximal, affiché avant le tir
export const SHOTS = 5
export const GOALS = 3

export const levels = [
  { id: 'amateur', name: 'Amateur', reward: 'Anecdotes', hint: 'Le gardien est lent. Visez loin de lui.', delay: 0.25, speed: 300, read: 0.4, habit: 0.4, drift: 0, wind: 0 },
  { id: 'moyen', name: 'Moyen', reward: 'Compo 4-3-3', hint: 'Le gardien est plus rapide et le ballon dévie un peu : gardez une marge avec les poteaux.', delay: 0.15, speed: 440, read: 0.5, habit: 0.5, drift: 26, wind: 0 },
  { id: 'difficile', name: 'Difficile', reward: 'Terminal caché', hint: 'Compensez le vent et changez de côté : le gardien se souvient de votre dernier tir.', delay: 0.05, speed: 600, read: 0.45, habit: 0.9, drift: 8, wind: 80 },
]

// Bonus du niveau Amateur
export const anecdotes = [
  "Je joue au foot en club depuis 10 ans. Côté supporter : le Real Madrid et l'OM.",
  "Mon premier contact avec la tech : une semaine d'observation chez Orange, en 3e.",
  "Hors du terrain, je parle français, anglais et espagnol, et j'aime les films d'auteur.",
  'Neon Labyrinth, mon jeu vidéo, se joue aussi à deux, en écran partagé.',
  "L'assistant du site n'utilise aucune IA externe : ses réponses sont écrites à la main.",
]
