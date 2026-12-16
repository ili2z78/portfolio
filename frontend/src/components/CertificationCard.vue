<script setup>
import { certification } from '../data/skills'
import Icon from './Icon.vue'
</script>

<template>
  <div data-item class="mt-16 md:mt-24">
    <h3 class="text-3xl font-bold md:text-4xl" style="font-stretch: 112%">Certification</h3>
    <div class="card group mt-6 flex flex-col gap-6 p-6 sm:flex-row sm:items-center md:p-8">
      <img v-if="certification.image" :src="certification.image" alt="Badge officiel Cisco" class="size-32 shrink-0 object-contain transition-transform duration-500 group-hover:rotate-6" />
      <!-- En attendant le badge officiel : une icône neutre, pas une imitation -->
      <span v-else class="blob grid size-28 shrink-0 place-items-center bg-pass text-pitch transition-transform duration-500 group-hover:rotate-12">
        <Icon name="medal" class="size-14 transition-transform duration-500 group-hover:-rotate-12" />
      </span>
      <div>
        <h4 class="text-2xl font-bold">{{ certification.title }}</h4>
        <p class="mt-1 text-mist">{{ certification.issuer }}</p>
        <p class="mt-3 max-w-prose leading-relaxed">{{ certification.text }}</p>
        <a v-if="certification.link" :href="certification.link" target="_blank" rel="noopener" class="btn btn-solid mt-5">Vérifier le badge</a>
      </div>
    </div>
  </div>
</template>
