import type { Quote } from './types'

// VitePress 构建时会把 notes.data.ts 转成导出 data 的模块；
// 源码层面的 .data.ts 只有 default export，因此这里用 ts-expect-error 跳过静态类型。
// @ts-expect-error VitePress injects the `data` export at build time
import { data as rawQuotes } from './data/notes.data'

export const quotes = rawQuotes as Quote[]
