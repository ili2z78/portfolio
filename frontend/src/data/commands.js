// Les commandes du terminal caché. Chacune renvoie des lignes : { text, tone, href }
//   tone : 'run' (orange), 'pass' (vert) ou 'mist' (gris)
// Le contenu vient de profile.js, projects.js et skills.js : rien n'est écrit deux fois.
import { apiUrl } from '../api'
import { statusLabels } from '../composables/usePipeline'
import { experiences, profile, stages } from './profile'
import { projects } from './projects'
import { bench, players } from './skills'

const line = (text, tone, href) => ({ text, tone, href })

const files = {
  'profil.txt': () => [line(profile.intro), line(profile.tagline, 'run')],
  'parcours.log': () => experiences.map(({ dates, place, role }) => line(`${dates.padEnd(21)} ${place} : ${role}`)),
  'competences.txt': () => [line(`Titulaires : ${players.map(({ name }) => name).join(', ')}`), line(`Banc : ${bench.join(', ')}`)],
  'projets.txt': () => projects.map(({ name, tech }) => line(`${name} : ${tech.join(', ')}`)),
}

export const commands = {
  help: {
    about: 'affiche cette aide',
    run: () => Object.entries(commands).filter(([, { about }]) => about).map(([name, { about, usage }]) => line(`${(usage ?? name).padEnd(16)} ${about}`)),
  },
  whoami: { about: 'qui est Ilian ?', run: () => files['profil.txt']() },
  ls: { about: 'liste les fichiers', run: () => [line(Object.keys(files).join('   '))] },
  cat: {
    about: 'lit un fichier',
    usage: 'cat <fichier>',
    options: () => Object.keys(files),
    run: ({ arg }) => (Object.hasOwn(files, arg) ? files[arg]() : [line(arg ? `cat : ${arg} : fichier introuvable` : 'cat : quel fichier ? Essayez ls', 'run')]),
  },
  cd: {
    about: 'va à une section du site',
    usage: 'cd <section>',
    options: () => stages.map(({ id }) => id),
    run({ arg, goTo }) {
      if (!stages.some(({ id }) => id === arg)) return [line(`Sections : ${stages.map(({ id }) => id).join(', ')}`, 'mist')]
      goTo(arg)
      return []
    },
  },
  pipeline: {
    about: 'état des jobs de la page',
    run: ({ statuses }) => stages.map(({ id, name }) => line(`${name.padEnd(12)} ${statusLabels[statuses[id]]}`, { passed: 'pass', running: 'run', pending: 'mist' }[statuses[id]])),
  },
  ping: {
    about: "teste l'API du site",
    async run() {
      const start = performance.now()
      try {
        const res = await fetch(apiUrl('/api/health'))
        if (!res.ok) throw new Error()
        const { uptime } = await res.json()
        return [line(`pong en ${Math.round(performance.now() - start)} ms, API démarrée depuis ${uptime} s`, 'pass')]
      } catch {
        return [line("L'API ne répond pas.", 'run')]
      }
    },
  },
  penaltys: {
    about: 'lance la séance de tirs au but',
    run({ open }) {
      open('penaltys')
      return []
    },
  },
  'pipeline-game': {
    about: 'répare le pipeline, contre la montre',
    run({ open }) {
      open('pipeline')
      return []
    },
  },
  cv: { about: 'ouvre le CV', run: () => [line('cv.pdf', 'pass', '/cv.pdf')] },
  clear: { about: "vide l'écran", run: () => null },
  exit: {
    about: 'ferme le terminal',
    run({ open }) {
      open(null)
      return []
    },
  },
  // Clins d'œil, absents de l'aide
  sudo: { run: () => [line("Carton rouge ! Vous n'êtes pas dans la liste des sudoers.", 'run')] },
  rm: { run: () => [line("Hors-jeu : ce pipeline n'a pas de sauvegarde.", 'run')] },
}

export async function execute(input, context) {
  const [name, ...rest] = input.trim().split(/\s+/)
  const command = Object.hasOwn(commands, name.toLowerCase()) ? commands[name.toLowerCase()] : null
  if (!command) return [line(`${name} : commande introuvable. Tapez help.`, 'run')]
  return command.run({ ...context, arg: rest.join(' ').toLowerCase() })
}

// Touche Tab : complète la commande, ou son fichier / sa section
export function complete(input) {
  const [, name, arg] = input.match(/^\s*(\S+)\s+(\S*)$/) ?? []
  const options = name ? (commands[name]?.options?.() ?? []) : Object.keys(commands).filter((key) => commands[key].about)
  const matches = options.filter((option) => option.startsWith(name ? arg : input.trim()))
  if (matches.length !== 1) return input
  return name ? `${name} ${matches[0]}` : `${matches[0]} `
}
