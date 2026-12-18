import { defineConfigWithTheme } from 'vitepress'
import { buildBlogRSS } from './theme/rss'
import type { BlogThemeConfig } from './theme/types'

/** 站点域名。GitHub Pages 与 Cloudflare Pages 的正式地址不同，构建时可用 SITE_URL 覆盖。 */
const SITE_URL = process.env.SITE_URL ?? 'https://shennian-studio.github.io/shennian/'

const RSS_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20">
  <path fill="currentColor" d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1Z"/>
</svg>`

const GITEE_ICON_SVG = `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="20">
  <path fill="currentColor" d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm6.09 5.333c.328 0 .593.266.593.593v1.482a.594.594 0 0 1-.593.593H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.593.593.593h5.63a.594.594 0 0 0 .593-.593v-1.481a.594.594 0 0 0-.593-.594H9.777v-.148h7.333c.328 0 .594-.266.594-.594v-1.481a.594.594 0 0 0-.594-.594H9.777v-.148h5.63c.328 0 .593.266.593.593v1.482c0 .327-.265.593-.593.593h-5.63z"/>
</svg>`

const CSDN_ICON_SVG = `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="20">
  <path fill="currentColor" d="M21.6 13.1c-.1-.3-.3-.6-.6-.8-.2-.2-.5-.3-.8-.4l1.5-2.4c.4-.7.3-1.5-.3-2-.7-.5-1.5-.3-2.2.4l-1.6 2.3c-1.1-.3-2.3-.5-3.6-.5h-2.5c-.1 0-.1 0-.2.1l-1.2-3c-.2-.2-.5-.3-.8-.3H5.4c-.7 0-1.3.5-1.4 1.2L2.1 13.3c-.1.5.3.9.7 1 .2.1.4.2.6.2h1.6c.2 0 .4-.1.6-.2.5.4 1.2.6 2.3.6.8 0 1.5-.3 2-.7.3-.4.5-.9.7-1.5l.4-1c.2-.6.3-1.3.2-1.9z"/>
</svg>`

export default defineConfigWithTheme<BlogThemeConfig>({
  lang: 'zh-CN',
  title: '深念',
  titleTemplate: ':title | 深念',
  description: '记录后端服务、系统运维、容器化部署与 AI 工具链的工程实践。',
  base: process.env.VITEPRESS_BASE || '/',

  head: [
    ['link', { rel: 'icon', type: 'image/svg', href: `${process.env.VITEPRESS_BASE || '/'}horse.svg` }],
    ['meta', { name: 'author', content: '深念' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: '深念' }],
    ['meta', { property: 'og:title', content: '深念' }],
    ['meta', { property: 'og:description', content: '记录后端服务、系统运维、容器化部署与 AI 工具链的工程实践。' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
  ],

  lastUpdated: false,
  ignoreDeadLinks: true,
  cleanUrls: false,
  // 这些 Markdown 是仓库内部文档，不作为站点页面发布
  srcExclude: ['README.md', 'posts/README.md', 'posts/SKILL.md'],

  markdown: {
    theme: {
      light: 'vitesse-light',
      dark: 'vitesse-dark',
    },
    config(md) {
      // 去掉标题里的重复空格，避免全角空格污染渲染
      md.core.ruler.push('normalize_heading', (state) => {
        for (const token of state.tokens) {
          if (token.type === 'inline' && token.children) {
            token.content = token.content.replace(/ /g, ' ')
          }
        }
      })

      // 文章标题由主题的 ArticleHeader 统一渲染；
      // 正文里与 frontmatter.title 完全一致的首个 H1 会重复，这里移除。
      md.core.ruler.push('strip_duplicate_h1', (state) => {
        const fm = (state.env as { frontmatter?: { title?: unknown } })?.frontmatter
        const title = String(fm?.title ?? '').trim()
        if (!title) return
        const tokens = state.tokens
        for (let i = 0; i < tokens.length; i++) {
          const open = tokens[i]
          if (open.type !== 'heading_open' || open.tag !== 'h1') continue
          const inline = tokens[i + 1]
          const text = inline?.type === 'inline' ? (inline.content ?? '').trim() : ''
          if (text !== title) return
          let j = i + 2
          while (j < tokens.length && tokens[j].type !== 'heading_close') j++
          tokens.splice(i, j - i + 1)
          return
        }
      })
    },
  },

  themeConfig: {
    siteName: '深念',
    tagline: '记录工程实践、系统设计与踩坑过程。',
    logo: '/horse.svg',
    nav: [
      { text: '首页', link: '/' },
      { text: '文章', link: '/blogs/' },
      { text: '归档', link: '/archives.html' },
      { text: '关于', link: '/about.html' },
    ],
    sidebar: [],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/chentianxiong123', ariaLabel: 'GitHub' },
      { icon: { svg: GITEE_ICON_SVG }, link: 'https://gitee.com/dllm7tou', ariaLabel: 'Gitee' },
      { icon: { svg: CSDN_ICON_SVG }, link: 'https://blog.csdn.net/qq_36710118', ariaLabel: 'CSDN' },
      { icon: { svg: RSS_ICON_SVG }, link: `${SITE_URL}feed.xml`, ariaLabel: 'RSS' },
    ],
    search: {
      provider: 'local',
      options: {
        detailedView: true,
      },
    },
    editLink: {
      pattern: 'https://github.com/shennian-studio/shennian/edit/master/:path',
      text: '在 GitHub 上编辑此页',
    },
    footer: {
      message: '记录工程实践、系统设计与踩坑过程。',
      copyright: 'Copyright © 2026 深念 · MIT License',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'medium',
        timeStyle: 'short',
      },
    },
  },

  buildEnd: buildBlogRSS,
})
