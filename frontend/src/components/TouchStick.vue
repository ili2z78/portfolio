<script setup>
import { ref } from 'vue'

// Joystick tactile : envoie { x, y }, entre -1 et 1
const emit = defineEmits(['move'])
const RANGE = 38
const base = ref(null)
const knob = ref({ x: 0, y: 0 })
let pointer = null

function follow(event) {
  if (pointer !== event.pointerId) return
  const box = base.value.getBoundingClientRect()
  let x = (event.clientX - box.left - box.width / 2) / RANGE
  let y = (event.clientY - box.top - box.height / 2) / RANGE
  const length = Math.hypot(x, y)
  if (length > 1) [x, y] = [x / length, y / length]
  knob.value = { x, y }
  emit('move', length < 0.25 ? { x: 0, y: 0 } : { x, y })
}
function grab(event) {
  if (pointer !== null) return
  pointer = event.pointerId
  base.value.setPointerCapture(pointer)
  follow(event)
}
function release(event) {
  if (pointer !== event.pointerId) return
  pointer = null
  knob.value = { x: 0, y: 0 }
  emit('move', { x: 0, y: 0 })
}
</script>

<template>
  <div ref="base" class="size-32 touch-none place-items-center rounded-full border-2 border-mist/40 bg-leaf select-none" aria-hidden="true" @pointerdown.prevent="grab" @pointermove="follow" @pointerup="release" @pointercancel="release" @contextmenu.prevent>
    <span class="size-14 rounded-full bg-chalk" :style="{ transform: `translate(${knob.x * RANGE}px, ${knob.y * RANGE}px)` }" />
  </div>
</template>
