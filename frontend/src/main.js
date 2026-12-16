import { createApp } from 'vue'
import './style.css'
import { wakeUp } from './api'
import App from './App.vue'

createApp(App).mount('#app')

// En arrière-plan : le back est prêt quand le visiteur ouvre le chat
wakeUp()
