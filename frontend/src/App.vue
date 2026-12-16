<script setup>
import { ref } from 'vue'
import { about, profile } from './data/profile'
import CertificationCard from './components/CertificationCard.vue'
import ChatWidget from './components/ChatWidget.vue'
import ExperienceList from './components/ExperienceList.vue'
import FormationBoard from './components/FormationBoard.vue'
import GoalNet from './components/GoalNet.vue'
import HeroSection from './components/HeroSection.vue'
import Icon from './components/Icon.vue'
import PipelineLine from './components/PipelineLine.vue'
import ProjectCards from './components/ProjectCards.vue'
import RoadmapBoard from './components/RoadmapBoard.vue'
import StageSection from './components/StageSection.vue'
import TheHeader from './components/TheHeader.vue'

const goal = ref(null)
</script>

<template>
  <TheHeader />
  <main class="relative isolate flow-root overflow-x-clip">
    <HeroSection />

    <StageSection id="profil" title="Du code à la livraison">
      <div class="max-w-2xl space-y-5 text-xl leading-relaxed md:text-2xl md:leading-relaxed">
        <p v-for="text in about" :key="text">
          <template v-for="(word, i) in text.split(' ')" :key="i"><span data-word>{{ word }}</span>{{ ' ' }}</template>
        </p>
      </div>
    </StageSection>

    <StageSection id="parcours" title="Parcours" right reveal="slide">
      <ExperienceList />
    </StageSection>

    <StageSection id="stack" title="Mes compétences en 4-3-3">
      <FormationBoard />
      <CertificationCard />
    </StageSection>

    <StageSection id="projets" title="Projets" right>
      <ProjectCards />
    </StageSection>

    <StageSection id="site" title="Ce site est aussi un projet DevOps" reveal="pop">
      <RoadmapBoard />
    </StageSection>

    <StageSection id="contact" title="On en parle ?" right class="!mb-16">
      <p class="max-w-xl text-xl leading-relaxed text-mist">Mon code est sur GitHub, et c'est aussi là qu'on peut me trouver.</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a :href="profile.github" target="_blank" rel="noopener" class="btn btn-solid"><Icon name="code" class="size-5" />Voir mon GitHub</a>
        <a href="/cv.pdf" download="CV-Ilian-Arichi.pdf" class="btn btn-line"><Icon name="download" class="size-5" />Télécharger mon CV</a>
      </div>
      <template #after><GoalNet ref="goal" /></template>
    </StageSection>

    <PipelineLine @goal="goal.score()" />
  </main>
  <ChatWidget />
</template>
