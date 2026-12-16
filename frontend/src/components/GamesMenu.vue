<script setup>
import { games } from '../data/games'
import { useGames } from '../composables/useGames'
import Icon from './Icon.vue'
import ModalPanel from './ModalPanel.vue'

const { panel } = useGames()
</script>

<template>
  <ModalPanel title="Jeux" @close="panel = null">
    <ul class="grid gap-3 sm:grid-cols-2">
      <li v-for="(item, i) in games" :key="item.id">
        <button type="button" :autofocus="!i" class="group flex size-full items-center gap-4 rounded-[1.75rem] bg-leaf p-4 text-left transition-colors hover:bg-seam sm:flex-col sm:items-start sm:p-6" @click="panel = item.id">
          <span class="blob grid size-14 shrink-0 place-items-center bg-run text-pitch transition-transform duration-500 group-hover:rotate-12 sm:size-16"><Icon :name="item.icon" class="size-7 sm:size-8" /></span>
          <span>
            <strong class="block text-lg sm:text-xl">{{ item.name }}</strong>
            <span class="mt-0.5 block leading-snug text-mist">{{ item.text }}</span>
          </span>
        </button>
      </li>
    </ul>
  </ModalPanel>
</template>
