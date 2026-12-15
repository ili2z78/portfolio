<script setup>
import { ref } from 'vue'
import { profile } from './data/profile'
import ExperienceList from './components/ExperienceList.vue'
import GoalNet from './components/GoalNet.vue'
import HeroSection from './components/HeroSection.vue'
import PipelineLine from './components/PipelineLine.vue'
import RoadmapBoard from './components/RoadmapBoard.vue'
import StackList from './components/StackList.vue'
import StageSection from './components/StageSection.vue'
import TheHeader from './components/TheHeader.vue'

const goal = ref(null)
</script>

<template>
  <TheHeader />
  <main class="relative flow-root overflow-x-clip">
    <HeroSection />

    <StageSection id="profil" title="Du code à la livraison">
      <div class="max-w-2xl space-y-5 text-xl leading-relaxed md:text-2xl md:leading-relaxed">
        <p>J'ai commencé par construire des applications web. Aujourd'hui, je travaille sur ce qui les amène en production.</p>
        <p class="text-mist">Chez CA-GIP, je suis dans l'équipe CI/CD : GitLab CI, Python et AWS. Mon passé de développeur m'aide à comprendre ceux qui utilisent ces pipelines.</p>
      </div>
    </StageSection>

    <StageSection id="parcours" title="Parcours" right>
      <ExperienceList />
    </StageSection>

    <StageSection id="stack" title="Mes outils">
      <StackList />
    </StageSection>

    <StageSection id="projet" title="Ce site est aussi un projet DevOps" right>
      <RoadmapBoard />
    </StageSection>

    <StageSection id="contact" title="On en parle ?" class="!mb-16">
      <p class="max-w-xl text-xl leading-relaxed text-mist">Mon code est sur GitHub, et c'est aussi là qu'on peut me trouver.</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a :href="profile.github" target="_blank" rel="noopener" class="bg-chalk px-6 py-4 font-semibold text-pitch transition-colors hover:bg-run">Voir mon GitHub</a>
        <a href="/cv.pdf" download="CV-Ilian-Arichi.pdf" class="border border-mist/50 px-6 py-4 font-semibold transition-colors hover:border-chalk">Télécharger mon CV</a>
      </div>
      <template #after><GoalNet ref="goal" /></template>
    </StageSection>

    <PipelineLine @goal="goal.score()" />
  </main>
</template>
