import { createPostsLoader } from './posts'

/**
 * 全部文章的元数据。构建时注入客户端，供列表页 / 归档页 / 标签页使用。
 * 只保留渲染列表所需的最小字段，避免把正文塞进客户端包。
 */
export default createPostsLoader()
