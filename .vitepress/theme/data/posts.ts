import { createContentLoader } from 'vitepress'
import type { Post } from '../types'

/** 中文按字符数估算阅读时长（每分钟约 500 字）。 */
export function estimateReadingTime(src: string): number {
  const text = src
    // 去掉 frontmatter
    .replace(/^---[\s\S]*?---\s*/, '')
    // 去掉代码块，避免把代码算进字数
    .replace(/```[\s\S]*?```/g, '')
    // 去掉行内代码与链接语法中的噪声
    .replace(/`[^`]*`/g, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, '')
  const chars = text.replace(/\s+/g, '').length
  return Math.max(1, Math.round(chars / 500))
}

/** 从正文里截取第一段可用文字作为摘要。 */
export function extractDescription(src: string, fallback: string): string {
  const body = src.replace(/^---[\s\S]*?---\s*/, '')
  const lines = body.split('\n')
  for (const line of lines) {
    const text = line.trim()
    // 跳过标题、代码围栏、表格、引用、列表、图片
    if (!text) continue
    if (/^(#{1,6}\s|```|~~~|>|\||[-*+]\s|\d+\.\s)/.test(text)) continue
    const cleaned = text
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`~]/g, '')
      .trim()
    if (cleaned.length >= 10) {
      return cleaned.length > 140 ? `${cleaned.slice(0, 140)}…` : cleaned
    }
  }
  return fallback
}

/** YAML 可能把日期解析成 Date 对象，统一归一化为 YYYY-MM-DD。 */
export function normalizeDate(raw: unknown): string {
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? '' : raw.toISOString().slice(0, 10)
  }
  const text = String(raw ?? '').trim()
  if (!text) return ''
  const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(text)
  if (match) {
    return `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`
  }
  const parsed = new Date(text)
  return Number.isNaN(parsed.getTime()) ? text : parsed.toISOString().slice(0, 10)
}

/** 把 VitePress 的 ContentData 映射成博客用的 Post。 */
export function toPost(page: {
  url: string
  src?: string
  frontmatter: Record<string, any>
}): Post {
  const frontmatter = page.frontmatter
  const title = String(frontmatter.title ?? '')
  const date = normalizeDate(frontmatter.date)
  return {
    url: page.url,
    title,
    date,
    description: frontmatter.description
      ? String(frontmatter.description)
      : extractDescription(page.src ?? '', title),
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [],
    category: frontmatter.category ? String(frontmatter.category) : undefined,
    readingTime: estimateReadingTime(page.src ?? ''),
  }
}

/** 按日期倒序排列。 */
export function byDateDesc(a: Post, b: Post): number {
  return a.date < b.date ? 1 : a.date > b.date ? -1 : 0
}

/** posts 目录下的文章元数据 loader。服务端与客户端共用。 */
export function createPostsLoader() {
  return createContentLoader('posts/*.md', {
    includeSrc: true,
    transform(rawData) {
      return rawData
        .filter((page) => !/(README|SKILL)\.html$/.test(page.url))
        .map(toPost)
        .sort(byDateDesc)
    },
  })
}
