import { createContentLoader } from 'vitepress'
import type { Quote } from '../types'

/**
 * 解析 notes/quotes.md：
 *   ## 分类
 *   > 句子 —— 出处（出处可省略）
 */
export function parseQuotes(src: string): Quote[] {
  const body = src.replace(/^---[\s\S]*?---\s*/, '')
  let category = '杂句'
  const quotes: Quote[] = []

  for (const line of body.split(/\r?\n/)) {
    const heading = /^##\s+(.+?)\s*$/.exec(line)
    if (heading) {
      category = heading[1].trim()
      continue
    }

    const match = /^>\s*(.+?)\s*$/.exec(line)
    if (!match) continue

    const content = match[1]
    const sep = content.indexOf('——')
    const text = (sep >= 0 ? content.slice(0, sep) : content).trim()
    const source = sep >= 0 ? content.slice(sep + 2).trim() : ''
    if (text) quotes.push({ text, source, category })
  }

  return quotes
}

export default createContentLoader('notes/quotes.md', {
  includeSrc: true,
  transform(rawData) {
    const page = rawData[0]
    return page?.src ? parseQuotes(page.src) : []
  },
})
