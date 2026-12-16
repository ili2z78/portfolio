<script setup>
import { ref } from 'vue'
import { useGames } from './composables/useGames'
import { about, profile } from './data/profile'
import CertificationCard from './components/CertificationCard.vue'
import ChatWidget from './components/ChatWidget.vue'
import ContactForm from './components/ContactForm.vue'
import ExperienceList from './components/ExperienceList.vue'
import FormationBoard from './components/FormationBoard.vue'
import GamesMenu from './components/GamesMenu.vue'
import GoalNet from './components/GoalNet.vue'
import HeroSection from './components/HeroSection.vue'
import Icon from './components/Icon.vue'
import MatchGame from './components/MatchGame.vue'
import PenaltyGame from './components/PenaltyGame.vue'
import PipelineGame from './components/PipelineGame.vue'
import PipelineLine from './components/PipelineLine.vue'
import ProjectCards from './components/ProjectCards.vue'
import QuizGame from './components/QuizGame.vue'
import RiddlePanel from './components/RiddlePanel.vue'
import RoadmapBoard from './components/RoadmapBoard.vue'
import SecretReveal from './components/SecretReveal.vue'
import StageSection from './components/StageSection.vue'
import TerminalWindow from './components/TerminalWindow.vue'
import TheFooter from './components/TheFooter.vue'
import TheHeader from './components/TheHeader.vue'

const goal = ref(null)
const { panel } = useGames()
const riddle = ref(null) // l'énigme ouverte
const surprise = ref(false) // le code est bon
</script>

<template>
  <TheHeader />
  <main class="relative isolate flow-root overflow-x-clip">
    <HeroSection />

    <StageSection id="profil" title="Du code à la livraison" @riddle="riddle = $event">
      <div class="max-w-2xl space-y-5 text-xl leading-relaxed md:text-2xl md:leading-relaxed">
        <p v-for="text in about" :key="text">
          <template v-for="(word, i) in text.split(' ')" :key="i"><span data-word>{{ word }}</span>{{ ' ' }}</template>
        </p>
      </div>
    </StageSection>

    <StageSection id="parcours" title="Parcours" right reveal="slide" @riddle="riddle = $event">
      <ExperienceList />
    </StageSection>

    <StageSection id="stack" title="Mes compétences en 4-3-3" @riddle="riddle = $event">
      <FormationBoard />
      <CertificationCard />
    </StageSection>

    <StageSection id="projets" title="Projets" right @riddle="riddle = $event">
      <ProjectCards />
    </StageSection>

    <StageSection id="site" title="Ce site est aussi un projet DevOps" reveal="pop" @riddle="riddle = $event">
      <RoadmapBoard />
    </StageSection>

    <StageSection id="contact" title="On en parle ?" right class="!mb-16" @riddle="riddle = $event">
      <p class="max-w-xl text-xl leading-relaxed text-mist">Une question, une idée, un projet&nbsp;? Écrivez-moi ici.</p>
      <ContactForm class="mt-8" />
      <div class="mt-8 flex flex-wrap gap-3">
        <a :href="profile.github" target="_blank" rel="noopener" class="btn btn-line"><Icon name="code" class="size-5" />Voir mon GitHub</a>
        <a href="/cv.pdf" download="CV-Ilian-Arichi.pdf" class="btn btn-line"><Icon name="download" class="size-5" />Télécharger mon CV</a>
      </div>
      <template #after><GoalNet ref="goal" /></template>
    </StageSection>

    <PipelineLine @goal="goal.score()" />
  </main>
  <TheFooter @unlock="surprise = true" />
  <ChatWidget />
  <PenaltyGame v-if="panel === 'penaltys'" />
  <GamesMenu v-if="panel === 'jeux'" />
  <MatchGame v-if="panel === 'match'" />
  <PipelineGame v-if="panel === 'pipeline'" />
  <QuizGame v-if="panel === 'quiz'" />
  <RiddlePanel v-if="riddle" :riddle="riddle" @close="riddle = null" />
  <SecretReveal v-if="surprise" @open="panel = 'terminal'" @done="surprise = false" />
  <TerminalWindow v-if="panel === 'terminal'" />
</template>
