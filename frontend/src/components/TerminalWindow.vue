<script setup>
import { nextTick, ref } from 'vue'
import { complete, execute } from '../data/commands'
import { useGames } from '../composables/useGames'
import { usePipeline } from '../composables/usePipeline'
import ModalPanel from './ModalPanel.vue'

const PROMPT = 'visiteur@ilian:~$'
const tones = { run: 'text-run', pass: 'text-pass', mist: 'text-mist' }

const { panel, goTo } = useGames()
const { statuses } = usePipeline()

const entries = ref([
  { text: 'Bien joué, vous avez trouvé le terminal.', tone: 'pass' },
  { text: 'Tapez help pour voir les commandes.', tone: 'mist' },
])
const draft = ref('')
const screen = ref(null)
const input = ref(null)
const history = []
let position = 0

async function submit() {
  const command = draft.value
  draft.value = ''
  entries.value.push({ text: `${PROMPT} ${command}`, tone: 'run' })
  if (command.trim()) {
    history.push(command)
    position = history.length
    const lines = await execute(command, { statuses, goTo, open: (name) => (panel.value = name) })
    if (lines === null) entries.value = []
    else entries.value.push(...lines)
  }
  await nextTick()
  screen.value?.scrollTo({ top: screen.value.scrollHeight })
}

// Flèches haut et bas : commandes précédentes
function recall(step) {
  position = Math.min(Math.max(position + step, 0), history.length)
  draft.value = history[position] ?? ''
}

// Tab complète s'il y a quelque chose à compléter, sinon il garde son rôle normal
function onTab(event) {
  const completed = complete(draft.value)
  if (!draft.value || completed === draft.value) return
  event.preventDefault()
  draft.value = completed
}
</script>

<template>
  <ModalPanel title="Terminal" @close="panel = null">
    <div ref="screen" class="h-[min(26rem,60svh)] overflow-y-auto rounded-[1.6rem] bg-black/50 p-5 font-mono text-sm leading-relaxed" @click="input.focus()">
      <div role="log" aria-live="polite">
        <p v-for="(entry, i) in entries" :key="i" class="min-h-[1em] break-words whitespace-pre-wrap" :class="tones[entry.tone]">
          <a v-if="entry.href" :href="entry.href" target="_blank" rel="noopener" class="underline underline-offset-2">{{ entry.text }}</a>
          <template v-else>{{ entry.text }}</template>
        </p>
      </div>
      <form class="flex gap-2" @submit.prevent="submit">
        <label for="terminal-input" class="shrink-0 text-run">{{ PROMPT }}</label>
        <input id="terminal-input" ref="input" v-model="draft" autofocus type="text" maxlength="100" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" class="min-w-0 flex-1 bg-transparent caret-run outline-none" aria-label="Commande" @keydown.up.prevent="recall(-1)" @keydown.down.prevent="recall(1)" @keydown.tab.exact="onTab" />
      </form>
    </div>
  </ModalPanel>
</template>
