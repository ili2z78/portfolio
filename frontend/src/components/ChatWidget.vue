<script setup>
import { computed, nextTick, ref } from 'vue'
import { apiUrl, wakeUp } from '../api'
import { prefersReducedMotion } from '../composables/usePipeline'
import Avatar from './Avatar.vue'
import Icon from './Icon.vue'

const MAX_LENGTH = 500
const SLOW = 2500 // au-delà, on prévient que le back se réveille

const ui = {
  fr: { title: 'Une question sur Ilian ?', name: "L'assistant d'Ilian", idle: 'Répond à vos questions', typing: 'Écrit…', waking: 'L’agent se réveille…', placeholder: 'Écrivez votre question', send: 'Envoyer', close: 'Fermer', note: 'Les questions sans réponse sont enregistrées, sans votre identité, pour améliorer l’assistant.', offline: 'L’assistant ne répond pas. Réessayez plus tard.' },
  en: { title: 'A question about Ilian?', name: "Ilian's assistant", idle: 'Answers your questions', typing: 'Typing…', waking: 'The agent is waking up…', placeholder: 'Type your question', send: 'Send', close: 'Close', note: 'Unanswered questions are saved, without your identity, to improve the assistant.', offline: 'The assistant is not responding. Please try again later.' },
  es: { title: '¿Una pregunta sobre Ilian?', name: 'El asistente de Ilian', idle: 'Responde a sus preguntas', typing: 'Escribiendo…', waking: 'El agente se está despertando…', placeholder: 'Escriba su pregunta', send: 'Enviar', close: 'Cerrar', note: 'Las preguntas sin respuesta se guardan, sin su identidad, para mejorar el asistente.', offline: 'El asistente no responde. Inténtelo más tarde.' },
}

// Langue de départ : celle du navigateur, puis celle des messages du visiteur
const browser = navigator.language.slice(0, 2)
const lang = ref(browser in ui ? browser : 'en')

const open = ref(false)
const busy = ref(false)
const waking = ref(false)
const draft = ref('')
const messages = ref([]) // { from: 'visitor' | 'agent', text, mood, suggestions }
const list = ref(null)
const input = ref(null)
const launcher = ref(null)

// Pendant qu'il écrit il réfléchit, sinon il garde l'humeur de sa dernière réponse
const mood = computed(() => (busy.value ? 'thinking' : (messages.value.findLast((m) => m.from === 'agent')?.mood ?? 'happy')))

// Les questions déjà posées ne sont pas reproposées, sauf s'il n'en reste plus
function freshQuestions(questions) {
  if (!messages.value.length) return questions // l'accueil les montre toutes
  const asked = new Set(messages.value.filter((m) => m.from === 'visitor').map((m) => m.text))
  const fresh = questions.filter((question) => !asked.has(question))
  return (fresh.length ? fresh : questions).slice(0, 3)
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
// Une réponse plus longue met un peu plus de temps à « s'écrire »
const typingTime = (text) => 700 + Math.min(text.length * 5, 1100)

// Découpe le texte pour rendre les liens cliquables, sans jamais injecter de HTML
// (et garde « : », « ? » et « ! » collés au mot qui précède)
const parts = (text) => text.replace(/ (?=[:;?!])/g, '\u00a0').split(/(https:\/\/\S+)/).map((value) => ({ value, link: value.startsWith('https://') }))

async function scrollDown() {
  await nextTick()
  list.value?.scrollTo({ top: list.value.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

async function call(path, options) {
  busy.value = true
  const slow = setTimeout(() => {
    waking.value = true
    scrollDown()
  }, SLOW)
  scrollDown()
  const start = performance.now()
  let answer
  try {
    await wakeUp()
    const res = await fetch(apiUrl(path), options)
    const data = await res.json()
    if (res.ok) lang.value = data.lang
    answer = { text: data.reply ?? data.error, mood: res.ok ? data.mood : 'unsure', suggestions: freshQuestions(data.suggestions ?? []) }
  } catch {
    answer = { text: ui[lang.value].offline, mood: 'unsure', suggestions: [] }
  }
  clearTimeout(slow)
  waking.value = false
  await wait(Math.max(0, typingTime(answer.text) - (performance.now() - start)))
  busy.value = false
  messages.value.push({ from: 'agent', ...answer })
  scrollDown()
}

async function show() {
  open.value = true
  await nextTick()
  input.value?.focus()
  if (!messages.value.length) call(`/api/chat?lang=${lang.value}`)
}

async function hide() {
  open.value = false
  await nextTick()
  launcher.value?.focus()
}

async function send(text) {
  const message = text.trim()
  if (!message || busy.value) return
  draft.value = ''
  messages.value.push({ from: 'visitor', text: message })
  input.value?.focus()
  await call('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, lang: lang.value }),
  })
}
</script>

<template>
  <Transition name="pop">
    <button v-if="!open" ref="launcher" type="button" class="fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-full bg-chalk p-1.5 font-semibold sm:pr-6 text-pitch shadow-xl shadow-black/40 transition hover:-translate-y-1 hover:bg-run md:right-8 md:bottom-8" :aria-label="ui[lang].title" @click="show">
      <Avatar class="size-14 sm:size-12" />
      <!-- Sur mobile, seul l'avatar reste pour ne pas cacher la page -->
      <span class="hidden sm:inline">{{ ui[lang].title }}</span>
    </button>
  </Transition>

  <Transition name="pop">
    <section v-if="open" role="dialog" :aria-label="ui[lang].title" :lang="lang" class="fixed inset-x-3 bottom-3 z-40 flex h-[min(40rem,calc(100svh-6rem))] flex-col overflow-hidden rounded-[2rem] border border-chalk/10 bg-pitch/75 shadow-[0_24px_80px_-12px_rgb(0_0_0/0.65)] backdrop-blur-2xl sm:left-auto sm:w-[25rem] md:right-8 md:bottom-8" @keydown.esc="hide">
      <header class="flex items-center gap-3 py-3 pr-3 pl-4">
        <Avatar :mood="mood" class="size-16" />
        <div class="min-w-0 flex-1">
          <h2 class="truncate text-lg font-bold">{{ ui[lang].name }}</h2>
          <p class="text-sm text-mist" role="status">{{ waking ? ui[lang].waking : busy ? ui[lang].typing : ui[lang].idle }}</p>
        </div>
        <button type="button" class="grid size-11 place-items-center rounded-full text-mist transition-colors hover:bg-chalk/10 hover:text-chalk" :aria-label="ui[lang].close" @click="hide">
          <Icon name="close" class="size-5" />
        </button>
      </header>

      <div ref="list" class="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-3" role="log" aria-live="polite">
        <div v-for="(message, i) in messages" :key="i" class="bubble">
          <div class="flex items-end gap-2" :class="message.from === 'visitor' && 'justify-end'">
            <Avatar v-if="message.from === 'agent'" :mood="message.mood" class="size-8" />
            <p class="max-w-[82%] rounded-3xl px-4 py-2.5 leading-relaxed break-words whitespace-pre-line" :class="message.from === 'visitor' ? 'rounded-br-lg bg-chalk text-pitch' : 'rounded-bl-lg bg-seam/90'">
              <template v-for="(part, j) in parts(message.text)" :key="j">
                <a v-if="part.link" :href="part.value" target="_blank" rel="noopener" class="underline underline-offset-2 hover:text-run">{{ part.value }}</a>
                <template v-else>{{ part.value }}</template>
              </template>
            </p>
          </div>
          <!-- Seuls les boutons du dernier message restent actifs -->
          <div v-if="message.suggestions?.length && i === messages.length - 1" class="mt-3 flex flex-wrap gap-2 pl-10">
            <button v-for="question in message.suggestions" :key="question" type="button" class="rounded-full border border-mist/40 px-4 py-2 text-left text-sm transition hover:-translate-y-0.5 hover:border-run hover:text-run" @click="send(question)">{{ question }}</button>
          </div>
        </div>

        <div v-if="busy" class="bubble flex items-end gap-2" aria-hidden="true">
          <Avatar mood="thinking" class="size-8" />
          <p class="flex items-center gap-1.5 rounded-3xl rounded-bl-lg bg-seam/90 px-5 py-4">
            <span v-if="waking" class="mr-1.5 leading-none">{{ ui[lang].waking }}</span>
            <span v-for="n in 3" :key="n" class="dot size-2 rounded-full bg-chalk" :style="{ animationDelay: `${n * 0.16}s` }" />
          </p>
        </div>
      </div>

      <form class="p-3" @submit.prevent="send(draft)">
        <div class="flex items-center gap-2 rounded-full border border-mist/30 bg-pitch/60 p-1.5 focus-within:border-run">
          <input ref="input" v-model="draft" type="text" :maxlength="MAX_LENGTH" :placeholder="ui[lang].placeholder" :aria-label="ui[lang].placeholder" autocomplete="off" class="min-w-0 flex-1 bg-transparent px-4 py-2 outline-none placeholder:text-mist" />
          <button type="submit" :disabled="busy || !draft.trim()" :aria-label="ui[lang].send" class="grid size-11 place-items-center rounded-full bg-run text-pitch transition hover:bg-chalk disabled:bg-seam disabled:text-mist">
            <Icon name="send" class="size-5" />
          </button>
        </div>
        <p class="mt-2 px-4 text-center text-xs leading-snug text-mist">{{ ui[lang].note }}</p>
      </form>
    </section>
  </Transition>
</template>

<style scoped>
.pop-enter-active,
.pop-leave-active {
  transform-origin: bottom right;
  transition: opacity 0.25s, transform 0.35s cubic-bezier(0.2, 0.9, 0.2, 1);
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.9);
}
@media (prefers-reduced-motion: no-preference) {
  .bubble {
    animation: arrive 0.35s cubic-bezier(0.2, 0.9, 0.2, 1);
  }
  .dot {
    animation: typing 1.1s infinite ease-in-out;
  }
}
@keyframes arrive {
  from { opacity: 0; transform: translateY(14px) scale(0.96); }
}
@keyframes typing {
  0%, 60%, 100% { transform: none; opacity: 0.45; }
  30% { transform: translateY(-6px); opacity: 1; }
}
</style>
