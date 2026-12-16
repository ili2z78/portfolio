import { createApp } from 'vue'
import './style.css'
import { wakeUp } from './api'
import App from './App.vue'

createApp(App).mount('#app')

// Un indice pour ceux qui ouvrent la console
console.log('%cpsst… appuie sur T', 'padding: 8px 16px; border-radius: 999px; background: #0b1e17; color: #ffb52e; font: 600 14px monospace')

// En arrière-plan : le back est prêt quand le visiteur ouvre le chat
wakeUp()
