import { defineConfigWithTheme } from 'vitepress'
import { buildBlogRSS } from './theme/rss'
import type { BlogThemeConfig } from './theme/types'

/** 站点域名。GitHub Pages 与 Cloudflare Pages 的正式地址不同，构建时可用 SITE_URL 覆盖。 */
const SITE_URL = process.env.SITE_URL ?? 'https://shennian-studio.github.io/shennian/'

const RSS_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20">
  <path fill="currentColor" d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1Z"/>
</svg>`

const GITEE_ICON_SVG = `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="20" height="20">
  <path fill="currentColor" d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.016 0zm6.09 5.333c.328 0 .593.266.592.593v1.482a.594.594 0 0 1-.593.592H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.592.593.592h5.63c.982 0 1.778-.796 1.778-1.778v-.296a.593.593 0 0 0-.592-.593h-4.15a.592.592 0 0 1-.592-.592v-1.482a.593.593 0 0 1 .593-.592h6.815c.327 0 .593.265.593.592v3.408a4 4 0 0 1-4 4H5.926a.593.593 0 0 1-.593-.593V9.778a4.444 4.444 0 0 1 4.445-4.444h8.296Z"/>
</svg>`

const CSDN_ICON_SVG = `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="20" height="20">
  <path fill="currentColor" d="M4.693 13.638c-.497.568-1.363.63-1.712.63-.648 0-1.144-.164-1.474-.488-.313-.307-.478-.76-.489-1.346-.025-1.358.744-2.762 2.074-2.762.635 0 1.124.455 1.311.644a.337.337 0 0 0 .282.099.38.38 0 0 0 .241-.159c.068-.087.135-.237.138-.401s-.057-.344-.243-.49a2.642 2.642 0 0 0-1.668-.591c-.819 0-1.627.376-2.218 1.033-.621.691-.953 1.63-.935 2.646.015.815.282 1.5.773 1.982.528.518 1.3.791 2.235.791 1.097 0 1.776-.325 2.154-.597a.584.584 0 0 0 .24-.456.702.702 0 0 0-.208-.497c-.23-.248-.448-.101-.503-.037ZM9.663 11.488a7.471 7.471 0 0 0-.698-.248c-.157-.048-.309-.091-.45-.131-.922-.26-1.027-.5-1.017-.68.022-.363.515-.853 1.352-.792.607.045 1.015.509 1.205.781.149.214.371.135.434.095a.602.602 0 0 0 .309-.514.626.626 0 0 0-.209-.488 2.654 2.654 0 0 0-3.347-.273c-.456.323-.744.772-.77 1.202-.064 1.061 1.015 1.366 1.803 1.588.214.061.429.127.667.202 1.14.357 1.173.717 1.092 1.267-.082.556-.696.834-1.685.761-1.029-.076-1.464-.61-1.612-.901-.05-.098-.205-.248-.413-.156-.514.229-.473.731-.26.993.339.416 1.15 1.035 2.667 1.035 1.734 0 2.255-.875 2.378-1.64.092-.572-.022-1.028-.348-1.396-.236-.267-.592-.495-1.101-.706ZM16.44 9.323c-.598-.431-1.393-.61-2.36-.532-.712.058-1.274.243-1.335.263l-.006.002a.437.437 0 0 0-.297.379l-.47 5.201a.337.337 0 0 0 .247.35l.072.02.066.018.086.021a7.914 7.914 0 0 0 1.64.183c.972 0 1.765-.23 2.36-.684.764-.583 1.141-1.5 1.118-2.725-.021-1.135-.398-1.974-1.121-2.495Zm-.662 4.461c-.836.639-2.09.562-2.677.481a.128.128 0 0 1-.109-.137l.397-4.248a.113.113 0 0 1 .086-.1c.999-.241 1.777-.168 2.312.218.189.137.348.331.471.568.176.339.277.765.286 1.234.017.916-.24 1.583-.765 1.984ZM23.967 10.41a1.92 1.92 0 0 0-.432-.919c-.399-.465-1.029-.689-1.848-.689-.734 0-1.372.228-1.947.799.007-.086.019-.159.018-.223s-.017-.116-.066-.163c-.048-.045-.077-.067-.127-.077-.05-.01-.122-.008-.256-.006a.587.587 0 0 0-.589.54s-.325 3.874-.428 5.165a.308.308 0 0 0 .073.228.36.36 0 0 0 .26.131h.387a.224.224 0 0 0 .226-.205l.273-2.929.014-.147a1.902 1.902 0 0 1 .082-.412c.014-.045.03-.092.047-.14.245-.694.803-1.72 1.971-1.694.84.018 1.449.455 1.385 1.114-.101 1.034-.266 3.1-.358 4.14-.019.209.182.273.252.273h.304a.442.442 0 0 0 .444-.404s.185-2.127.294-3.352l.048-.532a1.959 1.959 0 0 0-.026-.5Z"/>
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
  srcExclude: ['README.md', 'posts/README.md', 'posts/SKILL.md', 'notes/quotes.md'],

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
      { text: '摘录', link: '/notes/' },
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
