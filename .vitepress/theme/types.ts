import type { DefaultTheme } from 'vitepress'

/** 文章 frontmatter。所有文章至少包含 title / date。 */
export interface PostFrontmatter {
  title: string
  date: string
  description?: string
  tags?: string[]
  category?: string
}

/** 一篇文章的运行时数据。 */
export interface Post {
  /** 站内路径，已包含 base，例如 /posts/foo.html */
  url: string
  title: string
  date: string
  description?: string
  tags: string[]
  category?: string
  /** 预计阅读分钟数 */
  readingTime: number
}

/** 摘录页的一条句子。 */
export interface Quote {
  /** 句子正文 */
  text: string
  /** 作者/出处（可能为空） */
  source: string
  /** 分类名，来自 notes/quotes.md 的 ## 标题 */
  category: string
}

/** 主题扩展配置。 */
export interface BlogThemeConfig extends DefaultTheme.Config {
  /** 站点名称 */
  siteName?: string
  /** 站点一句话简介 */
  tagline?: string
  /** 博客列表每页篇数 */
  pageSize?: number
  /** 首页展示的最新文章数 */
  recentPostsCount?: number
  /** 是否开启评论 */
  comments?: boolean
  /** 社交链接 */
  socialLinks: DefaultTheme.Config['socialLinks']
}
