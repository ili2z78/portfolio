<script setup>
import { ref } from 'vue'
import { isCode } from '../composables/secret'

const emit = defineEmits(['unlock'])
const draft = ref('')
const wrong = ref(false)

async function submit() {
  if (!draft.value.trim()) return
  if (await isCode(draft.value)) {
    draft.value = ''
    document.activeElement?.blur()
    emit('unlock')
  } else wrong.value = true
}
</script>

<template>
  <footer class="relative mx-auto flex max-w-7xl justify-center px-5 pb-10">
    <form @submit.prevent="submit">
      <input v-model="draft" type="text" maxlength="20" placeholder="Code ?" aria-label="Code" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" :aria-invalid="wrong" class="w-32 rounded-full border border-seam bg-transparent px-4 py-2 text-center font-mono text-sm uppercase outline-none transition-colors placeholder:text-mist/70 placeholder:normal-case focus:border-mist" :class="{ shake: wrong }" @animationend="wrong = false" @input="wrong = false" />
    </form>
  </footer>
</template>

<style scoped>
.shake {
  animation: shake 0.4s;
}
@keyframes shake {
  20%, 60% { transform: translateX(-7px); }
  40%, 80% { transform: translateX(7px); }
}
@media (prefers-reduced-motion: reduce) {
  /* Pas de secousse : le bord change de couleur un instant */
  .shake {
    animation-name: blink;
  }
  @keyframes blink {
    50% { border-color: var(--color-run); }
  }
}
</style>
