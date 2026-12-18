import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const postsDir = fileURLToPath(new URL('../posts', import.meta.url))

/** 直接从 Markdown frontmatter 里读取 tags，避免在 config 解析前触发内容加载器。 */
function readTags(): string[] {
  const tags = new Set<string>()
  for (const name of readdirSync(postsDir)) {
    if (!name.endsWith('.md')) continue
    if (name === 'README.md' || name === 'SKILL.md') continue
    const text = readFileSync(join(postsDir, name), 'utf-8')
    const match = /^tags:\s*\[(.*)\]\s*$/m.exec(text)
    if (!match) continue
    try {
      const list = JSON.parse(`[${match[1]}]`) as string[]
      for (const tag of list) tags.add(String(tag))
    } catch {
      // frontmatter 里的 tags 不是合法 JSON 数组时跳过该文件
    }
  }
  return [...tags].sort()
}

/** 为每个标签生成一个静态页面：/tags/<tag>.html */
export default {
  paths() {
    return readTags().map((tag) => ({ params: { tag } }))
  },
}
