import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['dist', 'public'] },
  js.configs.recommended,
  // essential : les erreurs de Vue, sans les règles de mise en forme
  ...vue.configs['flat/essential'],
  {
    languageOptions: { globals: globals.browser },
    rules: { 'vue/multi-word-component-names': 'off' }, // Icon et Avatar sont clairs comme ça
  },
]
