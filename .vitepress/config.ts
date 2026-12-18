import { defineConfigWithTheme } from 'vitepress'
import { buildBlogRSS } from './theme/rss'
import type { BlogThemeConfig } from './theme/types'

/** 站点域名。GitHub Pages 与 Cloudflare Pages 的正式地址不同，构建时可用 SITE_URL 覆盖。 */
const SITE_URL = process.env.SITE_URL ?? 'https://shennian-studio.github.io/shennian/'

const RSS_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20">
  <path fill="currentColor" d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1Z"/>
</svg>`

const GITEE_ICON_SVG = `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="20" height="20">
  <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.6 14.2c-.2.1-.4.2-.6.2H8.1c-.7 0-1.3-.5-1.4-1.2-.1-.7.4-1.3 1-1.4l7.9-1.5c.3-.1.5.1.6.4.1.3-.1.5-.4.6l-4.3 1.5c.1.2.2.4.2.6 0 .6-.4 1.1-1 1.2.6.3 1.2.5 1.9.5h1.4c.2-.1.4-.2.6-.2.9 0 1.6.7 1.6 1.6s-.7 1.6-1.6 1.6zm2.1-4.9c-.4.2-.8.4-1.3.4h-6.3c-.3 0-.6-.2-.6-.6 0-.3.2-.5.5-.6l6.1-1.3c.4-.1.8.2.8.6 0 .3-.2.6-.5.7l-2.6.9c.1.1.1.2.1.4 0 .2 0 .4-.1.5h2.4c.4 0 .8-.1 1.2-.3.7-.3 1.5-.1 2 .5.1.2.2.4.2.6 0 .8-.8 1.5-1.6 1.5-.3 0-.5-.1-.7-.2-.3-.2-.5-.5-.5-.8.2 0 .4 0 .6-.1.3-.1.5-.4.5-.7 0-.3-.2-.5-.5-.5h-.2zm-1.8-3.6c.6-.3 1.4-.1 1.7.5.2.3.2.7.1 1-.1.3-.3.6-.6.7-.2.1-.5.2-.7.2h-2.4c-.3 0-.5-.2-.5-.5s.2-.5.5-.5h2.3c.1 0 .2 0 .3-.1.1 0 .2-.1.2-.2 0-.1 0-.2-.1-.3-.1-.1-.2-.1-.3-.1h-.4c-.4 0-.8.1-1.1.3-.3.1-.6.2-.9.2-.5 0-1-.3-1.2-.8-.1-.3-.1-.7.1-1 .2-.4.5-.6.9-.7.2-.1.5-.1.7-.1.2 0 .4.1.5.2.2.2.3.4.3.7 0 .3-.1.5-.3.7-.2.2-.4.2-.7.2h-.2c-.1 0-.2.1-.2.2s0 .2.1.3c.1.1.2.1.3.1.3 0 .5-.1.8-.2.3-.1.7-.2 1.1-.2z"/>
</svg>`

const CSDN_ICON_SVG = `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="20" height="20">
  <path fill="currentColor" d="M4.4 5.6c-.4 0-.8.1-1.1.3L1.1 7.1c-.6.4-.9 1.1-.9 1.8v6.2c0 .8.4 1.5 1.1 1.9l2.2 1.2c.3.2.7.3 1.1.3h.1c.5 0 1-.2 1.4-.5.6-.5.9-1.2.9-2V7.9c0-.8-.4-1.5-1.1-1.9-.5-.3-1-.4-1.5-.4zm-.1 2c.2 0 .4.1.5.2.2.1.3.3.3.5v8.8c0 .2-.1.4-.3.5-.1.1-.3.2-.5.2s-.4-.1-.5-.2l-2.2-1.2c-.2-.1-.3-.3-.3-.5V9.7c0-.2.1-.4.3-.5l2.2-1.2c.1-.1.3-.2.5-.2zm15.8 0c.5 0 1 .2 1.4.5.4.3.7.8.7 1.3 0 .5-.2 1-.6 1.3-.3.3-.8.5-1.3.5h-4.5c-.3 0-.6.1-.8.4-.2.2-.3.5-.3.8s.1.6.3.8c.2.2.5.4.8.4h4.3c.9 0 1.7.4 2.3 1.1.5.6.8 1.4.8 2.2 0 1-.4 1.9-1.1 2.5-.7.6-1.5 1-2.5 1h-4.5c-.9 0-1.7-.4-2.3-1.1-.5-.6-.8-1.4-.8-2.2 0-.6.2-1.2.5-1.7.3-.5.8-.9 1.4-1.1-.5-.4-.8-.9-.8-1.5 0-.6.2-1.1.7-1.5-.4-.4-.7-.9-.7-1.5 0-.6.2-1.2.7-1.6.4-.4 1-.7 1.6-.7h6.9zm-.1 8h-4.5c-.4 0-.7.1-1 .4-.2.3-.4.6-.4 1 0 .4.1.7.4 1 .2.3.6.4 1 .4h4.5c.4 0 .8-.1 1-.4.3-.3.4-.6.4-1s-.1-.7-.4-1c-.2-.3-.6-.4-1-.4zm0-4.1h-4.5c-.2 0-.4.1-.5.2-.1.1-.2.3-.2.5s.1.4.2.5c.1.1.3.2.5.2h4.5c.2 0 .4-.1.5-.2.1-.1.2-.3.2-.5s-.1-.4-.2-.5c-.1-.1-.3-.2-.5-.2z"/>
</svg>`

export default defineConfigWithTheme<BlogThemeConfig>({
  lang: 'zh-CN',
  title: '深念',
  titleTemplate: ':title | 深念',
  description: '记录自己的折腾、踩坑与调试过程。',
  base: process.env.VITEPRESS_BASE || '/',

  head: [
    ['link', { rel: 'icon', type: 'image/svg', href: `${process.env.VITEPRESS_BASE || '/'}logo.svg` }],
    ['meta', { name: 'author', content: '深念' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: '深念' }],
    ['meta', { property: 'og:title', content: '深念' }],
    ['meta', { property: 'og:description', content: '记录自己的折腾、踩坑与调试过程。' }],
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
    tagline: '记录自己的折腾踩坑调试。',
    logo: '/logo.svg',
    nav: [
      { text: '首页', link: '/' },
      { text: '文章', link: '/blogs/' },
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
      message: '记录自己的折腾踩坑调试。',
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
