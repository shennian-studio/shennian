import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'

import Archives from './components/Archives.vue'
import AboutMe from './components/AboutMe.vue'
import TagPage from './components/TagPage.vue'
import MyLayout from './components/MyLayout.vue'

import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: MyLayout,
  enhanceApp({ app }) {
    app.component('Archives', Archives)
    app.component('AboutMe', AboutMe)
    app.component('TagPage', TagPage)
  },
} satisfies Theme
