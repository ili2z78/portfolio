<script setup>
import { computed, nextTick, ref } from 'vue'
import { questions, QUESTIONS } from '../data/quiz'
import { shuffle } from '../composables/shuffle'
import { useGames } from '../composables/useGames'
import ModalPanel from './ModalPanel.vue'
import ShotMark from './ShotMark.vue'

const { panel } = useGames()

const deal = () => shuffle(questions).slice(0, QUESTIONS).map((question) => ({ ...question, answer: question.options[0], options: shuffle(question.options) }))

const game = ref(deal())
const index = ref(0)
const chosen = ref(null)
const results = ref([]) // true ou false, une par question
const over = ref(false)
const question = computed(() => game.value[index.value])
const score = computed(() => results.value.filter(Boolean).length)
const verdict = computed(() => {
  if (score.value === QUESTIONS) return 'Sans-faute ! Vous me connaissez mieux que mon CV.'
  if (score.value >= 7) return 'Belle prestation.'
  if (score.value >= 4) return 'Un match nul honorable. Le site a encore des choses à vous apprendre.'
  return 'Petite défaite. Une visite du site, et la revanche est à vous.'
})

const next = ref(null)
const title = ref(null)

async function choose(option) {
  if (chosen.value !== null) return
  chosen.value = option
  results.value.push(option === question.value.answer)
  await nextTick()
  next.value?.focus({ preventScroll: true })
  next.value?.scrollIntoView({ block: 'nearest' })
}

async function proceed() {
  if (index.value === QUESTIONS - 1) over.value = true
  else {
    index.value++
    chosen.value = null
  }
  await nextTick()
  title.value?.focus()
}

async function replay() {
  game.value = deal()
  index.value = 0
  chosen.value = null
  results.value = []
  over.value = false
  await nextTick()
  title.value?.focus()
}

// Une fois répondu : la bonne réponse en vert, l'erreur en orange, le reste s'efface
function look(option) {
  if (chosen.value === null) return 'bg-leaf hover:bg-seam'
  if (option === question.value.answer) return 'bg-pass text-pitch'
  return option === chosen.value ? 'bg-run text-pitch' : 'bg-leaf opacity-50'
}
const nbsp = (text) => text.replace(/ (?=[?!:»])/g, '\u00a0').replace(/« /g, '«\u00a0')
</script>

<template>
  <ModalPanel title="Quiz" game @close="panel = null">
    <ul class="mb-5 flex flex-wrap gap-1.5 px-2" aria-label="Vos réponses">
      <li v-for="n in QUESTIONS" :key="n"><ShotMark :outcome="results[n - 1] === undefined ? null : results[n - 1] ? 'goal' : 'out'" :labels="['pas encore répondu', 'juste', 'faux']" /></li>
    </ul>

    <div v-if="over" class="px-2 pb-2">
      <h3 ref="title" tabindex="-1" class="display text-6xl outline-none" :class="score >= 7 ? 'text-pass' : 'text-chalk'">{{ score }} sur {{ QUESTIONS }}</h3>
      <p class="mt-4 text-lg leading-relaxed">{{ verdict }}</p>
      <button type="button" class="btn btn-solid mt-6" @click="replay">Rejouer</button>
    </div>

    <div v-else class="px-2 pb-2">
      <p class="text-sm text-mist">Question {{ index + 1 }} sur {{ QUESTIONS }}</p>
      <h3 ref="title" tabindex="-1" class="mt-1 text-2xl leading-snug font-bold text-balance outline-none">{{ nbsp(question.text) }}</h3>
      <ul class="mt-5 grid gap-2 sm:grid-cols-2">
        <li v-for="(option, i) in question.options" :key="option">
          <button type="button" :autofocus="!i && !index" class="size-full rounded-[1.4rem] px-5 py-3.5 text-left font-semibold transition-[background-color,opacity]" :class="look(option)" :aria-disabled="chosen !== null" @click="choose(option)">{{ option }}</button>
        </li>
      </ul>
      <div class="mt-5 sm:min-h-32">
        <p role="status" class="leading-relaxed">
          <template v-if="chosen !== null"><strong :class="results.at(-1) ? 'text-pass' : 'text-run'">{{ results.at(-1) ? 'Juste.' : `Raté, c'était : ${question.answer}.` }}</strong>{{ ' ' }}{{ nbsp(question.why) }}</template>
        </p>
        <button v-if="chosen !== null" ref="next" type="button" class="btn btn-solid mt-4" @click="proceed">{{ index === QUESTIONS - 1 ? 'Voir le score' : 'Question suivante' }}</button>
      </div>
    </div>
  </ModalPanel>
</template>
