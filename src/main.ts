import '@fontsource/pt-sans/400.css'
import '@fontsource/pt-sans/700.css'
// Дизайн-система DNS: токены, иконки и стили используемых компонентов
import './assets/tokens.css'
import '@dns-modules/font-icon/font-icon.scss'
import '@dns-modules/select/style.css'
import '@dns-modules/custom-input/style.css'
import '@dns-modules/select-list/style.css'
import '@dns-modules/checkbox/style.css'
import '@dns-modules/base-ui-tooltip/style.css'
import '@dns-modules/base-ui-button/style.css'
import '@dns-modules/toggle/style.css'
import '@dns-modules/alert/style.css'
import '@dns-modules/base-link/style.css'
import '@dns-modules/base-ui-tabs/style.css'
import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createI18n } from 'vue-i18n'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)
// Нужен компонентам ДС: свои переводы они берут из vue-i18n
app.use(createI18n({ legacy: false, locale: 'ru', fallbackLocale: 'ru' }))

app.mount('#app')
