import type { Post } from './types'

// VitePress 构建时会把 posts.data.ts 转成导出 data 的模块；
// 源码层面的 .data.ts 只有 default export，因此这里用 ts-expect-error 跳过静态类型。
// @ts-expect-error VitePress injects the `data` export at build time
import { data as rawPosts } from './data/posts.data'

export const posts = rawPosts as Post[]
