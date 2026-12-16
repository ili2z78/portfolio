<script setup>
import { riddles } from '../data/riddles'
import { useLetters } from '../composables/secret'

const props = defineProps({ id: { type: String, required: true } })
defineEmits(['open'])

const riddle = riddles.find(({ id }) => id === props.id)
const letters = useLetters()
</script>

<template>
  <!-- Volontairement peu visible : un simple point sur la ligne. La zone cliquable fait 44 px -->
  <button v-if="riddle" type="button" class="group absolute left-1/2 z-10 grid size-11 -translate-1/2 cursor-pointer place-items-center rounded-full" :style="{ top: `${riddle.top}%` }" :aria-label="letters[id] ? `Énigme résolue, lettre ${letters[id]}` : 'Énigme'" @click="$emit('open', riddle)">
    <span v-if="letters[id]" class="grid size-7 place-items-center rounded-full bg-leaf font-mono text-sm font-bold text-pass">{{ letters[id] }}</span>
    <span v-else class="size-3 rounded-full border-2 border-mist/50 bg-pitch transition group-hover:scale-150 group-hover:border-run group-focus-visible:border-run" />
  </button>
</template>
