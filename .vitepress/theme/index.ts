import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'

import AboutMe from './components/AboutMe.vue'
import NotesPage from './components/NotesPage.vue'
import TagPage from './components/TagPage.vue'
import MyLayout from './components/MyLayout.vue'

import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: MyLayout,
  enhanceApp({ app }) {
    app.component('AboutMe', AboutMe)
    app.component('NotesPage', NotesPage)
    app.component('TagPage', TagPage)
  },
} satisfies Theme
