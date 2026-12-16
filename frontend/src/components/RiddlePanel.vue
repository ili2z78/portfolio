<script setup>
import { nextTick, ref } from 'vue'
import { riddles } from '../data/riddles'
import { solve, useLetters } from '../composables/secret'
import ModalPanel from './ModalPanel.vue'

const props = defineProps({ riddle: { type: Object, required: true } })
defineEmits(['close'])

const letters = useLetters()
const draft = ref('')
const message = ref('')
const result = ref(null)
const order = (n) => (n === 1 ? '1re' : `${n}e`)

async function submit() {
  if (!draft.value.trim()) return
  if (await solve(props.riddle, draft.value)) {
    message.value = ''
    await nextTick()
    result.value?.focus()
  } else message.value = "Ce n'est pas ça. La réponse est écrite dans cette section."
}
</script>

<template>
  <ModalPanel title="Énigme" @close="$emit('close')">
    <div class="px-2 pb-2">
      <p class="text-xl leading-relaxed">{{ riddle.question }}</p>
      <p class="mt-2 leading-relaxed text-mist">Un seul mot. Gardez sa {{ order(riddle.letter) }} lettre.</p>

      <div v-if="letters[riddle.id]" ref="result" tabindex="-1" class="mt-6 flex items-center gap-4 outline-none">
        <span class="grid size-16 place-items-center rounded-full bg-pass font-mono text-3xl font-bold text-pitch">{{ letters[riddle.id] }}</span>
        <p class="leading-relaxed">C'est votre lettre. Il y en a une dans chaque section.</p>
      </div>
      <form v-else class="mt-6 flex flex-wrap gap-3" @submit.prevent="submit">
        <input v-model="draft" autofocus type="text" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Votre réponse" class="min-w-0 flex-1 rounded-full border border-mist/40 bg-pitch/60 px-5 py-3 outline-none focus:border-run" />
        <button type="submit" class="btn btn-solid">Valider</button>
      </form>
      <p class="mt-4 min-h-6" role="status">{{ message }}</p>

      <!-- Les lettres trouvées, dans l'ordre de la page -->
      <ol class="mt-4 flex gap-2" aria-label="Lettres trouvées">
        <li v-for="{ id } in riddles" :key="id" class="grid size-10 place-items-center rounded-full font-mono font-bold" :class="letters[id] ? 'bg-seam text-pass' : 'bg-leaf text-mist'">{{ letters[id] ?? '·' }}</li>
      </ol>
    </div>
  </ModalPanel>
</template>
