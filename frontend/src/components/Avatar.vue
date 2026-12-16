<script setup>
// Personnage dessiné à la main en SVG. "mood" change son expression :
// happy | thinking | unsure | offside | wink | excited
defineProps({ mood: { type: String, default: 'happy' } })

const brows = {
  happy: 'M68 84q10-7 21-3M111 81q11-4 21 3',
  thinking: 'M68 86q10-4 21 0M111 76q11-8 21-1',
  unsure: 'M68 86q9-8 21-9M111 77q12 1 21 9',
  offside: 'M68 78q10-9 21-5M111 73q11-4 21 5',
  wink: 'M68 82q10-8 21-4M111 85q11-3 21 1',
  excited: 'M68 79q10-9 21-4M111 75q11-5 21 4',
}
const mouths = {
  happy: 'M84 124q16 15 32 0',
  thinking: 'M90 128q10-4 20-1',
  unsure: 'M86 129q7-7 14-1t14-2',
  wink: 'M84 124q18 15 32-3',
}
// Décalage du regard
const gaze = { thinking: [3, -4], unsure: [-3, 1] }
</script>

<template>
  <svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="100" cy="100" r="100" fill="#2f7d5b" />
    <g clip-path="url(#avatar-disc)">
      <!-- Sweat à capuche -->
      <path d="M22 206c2-38 34-54 78-54s76 16 78 54Z" fill="#eff4ea" />
      <path d="M62 158c8 20 68 20 76 0l-8-12H70Z" fill="#cfdacb" />
      <path d="M86 172v18M114 172v18" stroke="#2f7d5b" stroke-width="4" />
      <!-- Cou -->
      <path d="M84 134h32v22c-6 12-26 12-32 0Z" fill="#dba77f" />

      <g :class="['head', mood]">
        <circle cx="57" cy="103" r="9" fill="#e6b58d" />
        <circle cx="143" cy="103" r="9" fill="#e6b58d" />
        <path d="M58 92c0-32 18-46 42-46s42 14 42 46c0 34-18 56-42 56s-42-22-42-56Z" fill="#f4cba6" />
        <path d="M66 116a9 6 0 1 0 14 0M120 116a9 6 0 1 0 14 0" fill="#eea98a" opacity=".55" />

        <!-- Cheveux bouclés -->
        <g fill="#4b2e1f">
          <circle cx="60" cy="74" r="14" /><circle cx="66" cy="56" r="17" /><circle cx="84" cy="43" r="19" />
          <circle cx="106" cy="39" r="19" /><circle cx="126" cy="47" r="18" /><circle cx="139" cy="62" r="15" />
          <circle cx="142" cy="77" r="10" /><circle cx="78" cy="62" r="12" /><circle cx="95" cy="60" r="13" />
          <circle cx="113" cy="60" r="12" /><circle cx="128" cy="65" r="10" />
        </g>
        <path d="M70 50q8-9 18-5M98 34q12-5 20 4M122 52q9-3 13 6M84 62q8-6 15 1" stroke="#7a4f37" stroke-width="3.5" />

        <path :d="brows[mood]" stroke="#3d2518" stroke-width="6" />

        <!-- Yeux -->
        <g v-if="mood === 'excited'" stroke="#2b1a12" stroke-width="5">
          <path d="M71 101q8-11 16 0M113 101q8-11 16 0" />
        </g>
        <template v-else>
          <g class="eyes">
            <ellipse cx="79" cy="99" rx="8.5" ry="9.5" fill="#fff" />
            <circle :cx="80 + (gaze[mood]?.[0] ?? 0)" :cy="100 + (gaze[mood]?.[1] ?? 0)" r="5.6" fill="#4a2a18" />
            <circle :cx="82 + (gaze[mood]?.[0] ?? 0)" :cy="98 + (gaze[mood]?.[1] ?? 0)" r="1.8" fill="#fff" />
            <template v-if="mood !== 'wink'">
              <ellipse cx="121" cy="99" rx="8.5" ry="9.5" fill="#fff" />
              <circle :cx="120 + (gaze[mood]?.[0] ?? 0)" :cy="100 + (gaze[mood]?.[1] ?? 0)" r="5.6" fill="#4a2a18" />
              <circle :cx="122 + (gaze[mood]?.[0] ?? 0)" :cy="98 + (gaze[mood]?.[1] ?? 0)" r="1.8" fill="#fff" />
            </template>
          </g>
          <path v-if="mood === 'wink'" d="M113 101q8-7 16 0" stroke="#2b1a12" stroke-width="5" />
        </template>

        <path d="M100 103q5 8-2 10" stroke="#d1976d" stroke-width="3.5" />

        <!-- Bouche -->
        <path v-if="mood === 'excited'" d="M82 121h36c0 22-36 22-36 0Z" fill="#7a2d25" stroke="#7a2d25" stroke-width="3" />
        <ellipse v-else-if="mood === 'offside'" cx="100" cy="129" rx="8" ry="9" fill="#7a2d25" />
        <path v-else :d="mouths[mood]" stroke="#8a4233" stroke-width="4.5" />
      </g>

      <!-- Accessoires -->
      <g v-if="mood === 'thinking'">
        <path d="M112 206c0-30 4-46 10-54" stroke="#eff4ea" stroke-width="26" />
        <path d="M108 146q12-8 22 0 6 10-4 16-16 4-20-6Z" fill="#f4cba6" />
      </g>
      <g v-if="mood === 'offside'" class="card">
        <path d="M160 206v-58" stroke="#eff4ea" stroke-width="24" />
        <rect x="146" y="78" width="34" height="46" rx="6" fill="#ffd21f" transform="rotate(10 163 101)" />
        <circle cx="160" cy="132" r="13" fill="#f4cba6" />
      </g>
      <g v-if="mood === 'excited'" class="ball">
        <circle cx="160" cy="158" r="20" fill="#fff" />
        <path d="m160 149 9 6-3 10h-12l-3-10Z" fill="#17362a" />
        <path d="M160 149v-11M169 155l10-4M166 165l7 8M154 165l-7 8M151 155l-10-4" stroke="#17362a" stroke-width="2.5" />
      </g>
    </g>
    <defs>
      <clipPath id="avatar-disc"><circle cx="100" cy="100" r="100" /></clipPath>
    </defs>
  </svg>
</template>

<style scoped>
.head {
  transform-origin: 100px 150px;
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.head.thinking {
  transform: rotate(5deg);
}
.head.unsure {
  transform: rotate(-6deg);
}
@media (prefers-reduced-motion: no-preference) {
  .eyes {
    transform-origin: 100px 99px;
    animation: blink 4.5s infinite;
  }
  .card {
    transform-origin: 160px 206px;
    animation: raise 0.5s cubic-bezier(0.2, 0.9, 0.2, 1) both;
  }
  .ball {
    animation: bounce 0.5s ease-out 3 alternate-reverse both;
  }
}
@keyframes blink {
  0%, 95%, 100% { transform: scaleY(1); }
  97.5% { transform: scaleY(0.08); }
}
@keyframes raise {
  from { transform: translateY(90px) rotate(25deg); }
}
@keyframes bounce {
  from { transform: translateY(0); }
  to { transform: translateY(-22px); }
}
</style>
