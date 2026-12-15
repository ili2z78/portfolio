<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion, usePipeline } from '../composables/usePipeline'

gsap.registerPlugin(ScrollTrigger)

const emit = defineEmits(['goal'])
const { stages, statuses } = usePipeline()

const svg = ref(null)
const track = ref(null)
const trail = ref(null)
const ball = ref(null)

const scroll = { progress: 0 }
let anchors = {}
let samples = [] // [y, longueur] : retrouve vite où est le ballon pour une hauteur donnée
let total = 0
let reduced = false
let scored = false
let tween
let observer

// 1. Relie toutes les ancres [data-anchor] de la page par une courbe
function build() {
  const origin = svg.value.getBoundingClientRect()
  anchors = {}
  const points = [...svg.value.parentElement.querySelectorAll('[data-anchor]')].map((el) => {
    const box = el.getBoundingClientRect()
    const point = { x: box.left - origin.left, y: box.top - origin.top }
    anchors[el.dataset.anchor] = point
    return point
  })

  let d = `M${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]]
    const middle = (a.y + b.y) / 2
    d += ` C${a.x} ${middle} ${b.x} ${middle} ${b.x} ${b.y}`
  }
  track.value.setAttribute('d', d)
  trail.value.setAttribute('d', d)

  total = trail.value.getTotalLength()
  samples = Array.from({ length: 601 }, (_, i) => {
    const length = (total * i) / 600
    return [trail.value.getPointAtLength(length).y, length]
  })
  trail.value.style.strokeDasharray = total
  render()
}

function lengthAt(y) {
  const i = samples.findIndex(([sampleY]) => sampleY >= y)
  if (i === -1) return total
  if (i === 0) return 0
  const [y0, l0] = samples[i - 1]
  const [y1, l1] = samples[i]
  return l0 + ((y - y0) / (y1 - y0 || 1)) * (l1 - l0)
}

// 2. Place le ballon selon le scroll et met à jour l'état des jobs
function render() {
  const y = gsap.utils.interpolate(anchors.start.y, anchors.goal.y, scroll.progress)
  const length = reduced ? total : lengthAt(y)
  const point = trail.value.getPointAtLength(length)
  trail.value.style.strokeDashoffset = total - length
  ball.value.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${length * 0.9})`)

  const atGoal = scroll.progress > 0.995
  for (const { id } of stages) {
    const isLast = id === stages.at(-1).id
    const done = isLast ? atGoal : y > anchors[`${id}:bottom`].y
    statuses[id] = done ? 'passed' : y >= anchors[`${id}:top`].y ? 'running' : 'pending'
  }
  if (atGoal !== scored) {
    scored = atGoal
    if (scored) emit('goal')
  }
}

onMounted(() => {
  reduced = prefersReducedMotion()
  build()
  tween = gsap.to(scroll, {
    progress: 1,
    ease: 'none',
    onUpdate: render,
    scrollTrigger: { trigger: svg.value.parentElement, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.5 },
  })
  // Recalcule si la page change de taille (fenêtre, polices chargées…)
  observer = new ResizeObserver(() => {
    build()
    ScrollTrigger.refresh()
  })
  observer.observe(svg.value.parentElement)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  tween?.scrollTrigger?.kill()
  tween?.kill()
})
</script>

<template>
  <svg ref="svg" class="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none" aria-hidden="true">
    <path ref="track" class="stroke-chalk/20" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round" />
    <path ref="trail" class="stroke-chalk" stroke-width="3" />
    <g ref="ball">
      <circle r="15" class="fill-chalk" />
      <path d="M0-6 5.7-1.9 3.5 4.9H-3.5L-5.7-1.9Z" class="fill-pitch" />
      <path d="M0-6V-15M5.7-1.9 14.3-4.6M3.5 4.9 8.8 12.1M-3.5 4.9-8.8 12.1M-5.7-1.9-14.3-4.6" class="stroke-pitch" stroke-width="1.6" />
    </g>
  </svg>
</template>
