import { reactive } from 'vue'
import { codeHash, riddles } from '../data/riddles'
import { load, save } from './storage'

const KEY = 'portfolio-lettres'

// Seules les empreintes SHA-256 sont dans le code du site, jamais les réponses.
async function hash(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`ballon:${text}`))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

// Sans accents, espaces, majuscules ni pluriel
const clean = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '')
    .replace(/s$/, '')

// Lettres déjà trouvées : { profil: 'X' }
const saved = load(KEY, {})
const letters = reactive({})
for (const { id } of riddles) if (/^[A-Z]$/.test(saved[id])) letters[id] = saved[id]

// La lettre est prise dans la bonne réponse : elle n'est écrite nulle part
export async function solve(riddle, text) {
  const answer = clean(text)
  if ((await hash(answer)) !== riddle.hash) return false
  letters[riddle.id] = answer[riddle.letter - 1].toUpperCase()
  save(KEY, letters)
  return true
}

export const isCode = async (text) => (await hash(clean(text))) === codeHash

export const useLetters = () => letters
