<script setup>
import { nextTick, reactive, ref } from 'vue'
import { apiUrl, wakeUp } from '../api'
import Icon from './Icon.vue'

// Mêmes limites dans backend/routes/contact.js
const LIMITS = { name: 80, email: 160, message: 2000 }
const empty = { name: '', email: '', message: '', website: '' }

const form = reactive({ ...empty })
const state = ref('idle') // idle | sending | sent
const error = ref('')
const confirmation = ref(null)

async function send() {
  if (state.value === 'sending') return
  state.value = 'sending'
  error.value = ''
  try {
    await wakeUp()
    const res = await fetch(apiUrl('/api/contact'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    // Serveur éteint : la réponse n'est pas forcément du JSON
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error)
    Object.assign(form, empty)
    state.value = 'sent'
    await nextTick()
    confirmation.value?.focus({ preventScroll: true })
  } catch (failure) {
    error.value = failure instanceof TypeError || !failure.message ? "L'envoi a échoué. Réessayez dans un moment." : failure.message
    state.value = 'idle'
  }
}
</script>

<template>
  <Transition name="swap" mode="out-in">
    <form v-if="state !== 'sent'" class="max-w-2xl rounded-[2.25rem] bg-leaf p-5 sm:p-8" @submit.prevent="send">
      <div class="grid gap-5 sm:grid-cols-2">
        <label class="block">
          <span class="label">Votre nom</span>
          <input v-model="form.name" name="name" type="text" required :maxlength="LIMITS.name" autocomplete="name" class="field rounded-full" />
        </label>
        <label class="block">
          <span class="label">Votre e-mail</span>
          <input v-model="form.email" name="email" type="email" required :maxlength="LIMITS.email" autocomplete="email" class="field rounded-full" />
        </label>
      </div>
      <label class="mt-5 block">
        <span class="label">Votre message</span>
        <textarea v-model="form.message" name="message" required rows="5" :maxlength="LIMITS.message" class="field resize-y rounded-[1.5rem]" />
      </label>
      <!-- Champ piège : hors de l'écran, seuls les robots le remplissent -->
      <div class="absolute -left-[9999px]" aria-hidden="true">
        <label>Site web<input v-model="form.website" name="website" type="text" tabindex="-1" autocomplete="off" /></label>
      </div>
      <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" class="btn btn-solid disabled:opacity-60" :disabled="state === 'sending'">
          <Icon name="send" class="size-5" />{{ state === 'sending' ? 'Envoi en cours' : 'Envoyer le message' }}
        </button>
        <p class="text-sm text-mist">Je le reçois par e-mail. Ce site n'en garde pas de copie.</p>
      </div>
      <p role="alert" class="font-semibold text-run" :class="error && 'mt-4'">{{ error }}</p>
    </form>

    <div v-else ref="confirmation" tabindex="-1" role="status" class="max-w-2xl rounded-[2.25rem] bg-leaf p-8 outline-none sm:p-10">
      <!-- Le ballon entre en roulant, puis devient un job « passé » -->
      <svg viewBox="0 0 320 90" class="w-full max-w-sm overflow-visible" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path class="path stroke-chalk/40" d="M10 78H270" pathLength="1" stroke-width="3" />
        <g class="ball">
          <circle cx="270" cy="52" r="26" class="fill-chalk" />
          <path d="m270 42 9.500 6.900-3.600 11.200h-11.800l-3.600-11.200Z" class="fill-pitch" />
        </g>
        <g class="check">
          <circle cx="270" cy="52" r="32" class="fill-pass" />
          <path d="m256 53 10 10 19-21" class="stroke-pitch" stroke-width="7" />
        </g>
      </svg>
      <p class="mt-6 text-3xl font-bold" style="font-stretch: 112%">Message envoyé, belle passe !</p>
      <p class="mt-2 text-mist">Je vous répondrai par e-mail.</p>
      <button type="button" class="btn btn-line mt-6" @click="state = 'idle'">Écrire un autre message</button>
    </div>
  </Transition>
</template>

<style scoped>
@reference '../style.css';

.label {
  @apply mb-2 block pl-5 text-sm font-semibold;
}
.field {
  @apply w-full border border-mist/40 bg-pitch/60 px-5 py-3 transition-colors outline-none hover:border-mist focus:border-run;
}
.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.25s, transform 0.35s cubic-bezier(0.2, 0.9, 0.2, 1);
}
.swap-enter-from,
.swap-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
@media (prefers-reduced-motion: no-preference) {
  .path {
    stroke-dasharray: 1;
    animation: draw 0.9s 0.2s both ease-out;
  }
  .ball {
    transform-box: fill-box;
    transform-origin: center;
    animation: roll 0.9s 0.2s both cubic-bezier(0.2, 0.7, 0.3, 1);
  }
  .check {
    transform-box: fill-box;
    transform-origin: center;
    animation: stamp 0.5s 1.1s both cubic-bezier(0.3, 1.8, 0.5, 1);
  }
}
@keyframes draw {
  from { stroke-dashoffset: 1; }
}
@keyframes roll {
  from { transform: translateX(-250px) rotate(-560deg); }
}
@keyframes stamp {
  from { transform: scale(0); }
}
</style>
