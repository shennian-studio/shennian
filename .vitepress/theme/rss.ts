import { dirname, join } from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'
import type { FeedOptions, Item } from 'feed'
import { Feed } from 'feed'
import { createPostsLoader } from './data/posts'
import type { Post } from './types'

/** 站点域名。GitHub Pages 与 Cloudflare Pages 地址不同，构建时可用 SITE_URL 覆盖。 */
const SITE_URL = (process.env.SITE_URL ?? 'https://shennian-studio.github.io/shennian/').replace(
  /\/$/,
  '',
)

const AUTHOR = {
  name: '深念',
  link: `${SITE_URL}/`,
} as const

const FEED_OPTIONS: FeedOptions = {
  title: '深念',
  description: '记录后端服务、系统运维、容器化部署与 AI 工具链的工程实践。',
  id: `${SITE_URL}/`,
  link: `${SITE_URL}/`,
  copyright: 'MIT License',
  feedLinks: {
    xml: `${SITE_URL}/feed.xml`,
    json: `${SITE_URL}/feed.json`,
    atom: `${SITE_URL}/feed.atom`,
  },
  author: AUTHOR,
  image: `${SITE_URL}/horse.svg`,
  favicon: `${SITE_URL}/horse.svg`,
}

/** 把文章的绝对站内路径拼成完整 URL。 */
function absoluteUrl(url: string): string {
  return `${SITE_URL}${url.replace(/^\//, '')}`
}

async function buildItems(): Promise<Item[]> {
  const posts = (await createPostsLoader().load()) as Post[]
  return posts.map((post) => ({
    title: post.title,
    id: absoluteUrl(post.url),
    link: absoluteUrl(post.url),
    description: post.description,
    content: post.description,
    date: new Date(post.date),
    author: [AUTHOR],
    categories: post.tags.length ? post.tags : undefined,
  }))
}

async function writeFeed(name: string, items: Item[]): Promise<void> {
  const feed = new Feed(FEED_OPTIONS)
  for (const item of items) feed.addItem(item)

  const distDir = './.vitepress/dist'
  await mkdir(dirname(join(distDir, name)), { recursive: true })

  await Promise.all([
    writeFile(join(distDir, `${name}.xml`), feed.rss2(), 'utf-8'),
    writeFile(join(distDir, `${name}.atom`), feed.atom1(), 'utf-8'),
    writeFile(join(distDir, `${name}.json`), feed.json1(), 'utf-8'),
  ])
}

export async function buildBlogRSS(): Promise<void> {
  await writeFeed('feed', await buildItems())
}
