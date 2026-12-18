<template>
  <div class="post-list">
    <header class="list-header">
      <div class="list-title-row">
        <h2 class="list-title">文章</h2>
        <span class="list-count">{{ filteredPosts.length }} 篇</span>
      </div>
    </header>

    <!-- 双栏布局：左侧年份时间轴（贯穿全高）+ 右侧内容区 -->
    <div class="list-body">
      <!-- 年份侧边时间轴 -->
      <aside v-if="showYearSidebar && yearGroups.length" id="year-sidebar" class="year-sidebar" aria-label="年份时间轴">
        <div class="year-sidebar-title">年份</div>
        <button
          type="button"
          class="year-item"
          :class="{ active: activeYear === '' }"
          @click="setYear('')"
        >
          <span class="year-name">全部</span>
          <span class="year-count">{{ allPosts.length }}</span>
        </button>
        <button
          v-for="group in yearGroups"
          :key="group.year"
          type="button"
          class="year-item"
          :class="{ active: activeYear === group.year }"
          @click="setYear(group.year)"
        >
          <span class="year-name">{{ group.year }}</span>
          <span class="year-count">{{ group.posts.length }}</span>
        </button>
      </aside>

      <!-- 右侧：标签筛选 + 卡片列表 + 分页 -->
      <div class="card-area">
        <div v-if="showFilters && tagOptions.length" class="tag-filter">
          <button
            class="tag-chip"
            :class="{ active: activeTag === '' }"
            type="button"
            @click="setTag('')"
          >
            全部
          </button>
          <button
            v-for="tag in tagOptions"
            :key="tag"
            class="tag-chip"
            :class="{ active: activeTag === tag }"
            type="button"
            @click="setTag(tag)"
          >
            {{ tag }}
          </button>
        </div>

        <ul v-if="pagePosts.length" class="post-items">
          <li v-for="post in pagePosts" :key="post.url" class="post-item">
            <a class="post-link" :href="withBase(post.url)">
              <div class="post-head">
                <h3 class="post-title">{{ post.title }}</h3>
                <time class="post-date" :datetime="post.date">{{ post.date }}</time>
              </div>

              <p v-if="post.description" class="post-description">{{ post.description }}</p>

              <div class="post-foot">
                <span v-if="post.readingTime" class="post-meta">约 {{ post.readingTime }} 分钟</span>
                <span v-for="tag in post.tags" :key="tag" class="post-tag">{{ tag }}</span>
              </div>
            </a>
          </li>
        </ul>

        <p v-else class="post-empty">该条件下暂时没有文章。</p>

        <nav v-if="showPagination && totalPages > 1" class="pagination" aria-label="分页">
          <a
            v-if="currentPage > 1"
            class="page-link"
            :href="pageHref(currentPage - 1)"
            @click.prevent="goToPage(currentPage - 1)"
          >
            上一页
          </a>
          <span v-else class="page-link disabled">上一页</span>

          <template v-for="(item, index) in pageItems" :key="index">
            <span v-if="item === '…'" class="page-ellipsis">…</span>
            <a
              v-else
              class="page-link page-number"
              :class="{ active: item === currentPage }"
              :href="pageHref(item)"
              @click.prevent="goToPage(item)"
            >
              {{ item }}
            </a>
          </template>

          <a
            v-if="currentPage < totalPages"
            class="page-link"
            :href="pageHref(currentPage + 1)"
            @click.prevent="goToPage(currentPage + 1)"
          >
            下一页
          </a>
          <span v-else class="page-link disabled">下一页</span>

          <span class="page-jump">
            跳至
            <input
              v-model.number="jumpInput"
              class="page-jump-input"
              type="number"
              min="1"
              :max="totalPages"
              @keyup.enter="jumpToPage()"
              @blur="jumpInput = ''"
            />
            页
          </span>
        </nav>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { posts } from '../usePosts'
import type { Post } from '../types'

const props = withDefaults(
  defineProps<{
    /** 只展示前 N 篇（首页用），传入后不显示分页 */
    limit?: number
    /** 是否显示标签筛选（首页不需要） */
    showFilters?: boolean
    /** 是否显示分页 */
    showPagination?: boolean
    /** 是否显示年份侧边时间轴（博客列表页显示，首页不显示） */
    showYearSidebar?: boolean
  }>(),
  { showFilters: true, showPagination: true, showYearSidebar: false },
)

const { theme } = useData()
const route = useRoute()

const PAGE_SIZE = 12

const allPosts = posts as Post[]

const pageSize = computed(
  () => Number((theme.value as { pageSize?: number }).pageSize ?? PAGE_SIZE),
)

/** 当前激活的标签，来自 URL 查询参数 ?tag=xxx。 */
const activeTag = ref('')
/** 当前激活的年份，来自 URL 查询参数 ?year=xxx（'' = 全部）。 */
const activeYear = ref('')
/** 当前页码，来自 URL 查询参数 ?page=N。 */
const currentPage = ref(1)
/** 跳页输入框的值。 */
const jumpInput = ref<number | ''>('')

/** 生成带省略号的页码序列，例如 1 … 4 5 [6] 7 8 … 12。 */
const pageItems = computed<(number | '…')[]>(() => {
  const total = totalPages.value
  const current = safePage.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages = new Set<number>([1, total, current - 1, current, current + 1])
  const result: (number | '…')[] = []
  let prev = 0
  for (const p of [...pages].sort((a, b) => a - b)) {
    if (p < 1 || p > total) continue
    if (prev && p - prev > 1) result.push('…')
    result.push(p)
    prev = p
  }
  return result
})

/** 跳转到输入框指定的页码。 */
function jumpToPage(): void {
  const page = Number(jumpInput.value)
  if (Number.isFinite(page) && page >= 1 && page <= totalPages.value) {
    goToPage(page)
  }
  jumpInput.value = ''
}

function readQuery(): void {
  const params = new URLSearchParams(window.location.search)
  activeTag.value = params.get('tag') ?? ''
  activeYear.value = params.get('year') ?? ''
  const parsed = Number.parseInt(params.get('page') ?? '1', 10)
  currentPage.value = Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

/** 选择年份（'' = 全部），重置页码。 */
function setYear(year: string): void {
  activeYear.value = year
  currentPage.value = 1
  const params = new URLSearchParams(window.location.search)
  if (year) params.set('year', year)
  else params.delete('year')
  params.delete('page')
  const qs = params.toString()
  const base = route.path
  window.history.replaceState({}, '', qs ? `${base}?${qs}` : base)
}

onMounted(() => {
  readQuery()
  window.addEventListener('popstate', readQuery)
})

onUnmounted(() => {
  window.removeEventListener('popstate', readQuery)
})

// SPA 路由切换（例如从文章页回到 /blogs/）时重新读取查询参数
watch(
  () => route.path,
  () => {
    if (typeof window !== 'undefined') readQuery()
  },
)

const tagOptions = computed(() => {
  const tags = new Set<string>()
  for (const post of allPosts) {
    for (const tag of post.tags) tags.add(tag)
  }
  return [...tags].sort()
})

const filteredPosts = computed(() => {
  return allPosts.filter((post) => {
    if (activeTag.value && !post.tags.includes(activeTag.value)) return false
    if (activeYear.value && post.date.slice(0, 4) !== activeYear.value) return false
    return true
  })
})

/** 侧边栏年份分组：基于全部文章（新→旧），不受标签/年份筛选影响。 */
const yearGroups = computed(() => {
  const groups = new Map<string, Post[]>()
  for (const post of allPosts) {
    const year = post.date.slice(0, 4) || '未知'
    const bucket = groups.get(year)
    if (bucket) bucket.push(post)
    else groups.set(year, [post])
  }
  return [...groups.entries()]
    .map(([year, list]) => ({ year, posts: list }))
    .sort((a, b) => (a.year < b.year ? 1 : -1))
})

/** 首页只取前 limit 篇；其余页面走完整的标签过滤 + 分页。 */
const basePosts = computed(() =>
  props.limit ? allPosts.slice(0, props.limit) : filteredPosts.value,
)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(basePosts.value.length / pageSize.value)),
)

/** 页码越界时回退到有效范围。 */
const safePage = computed(() => Math.min(currentPage.value, totalPages.value))

const pagePosts = computed(() => {
  if (props.limit || !props.showPagination) return basePosts.value
  const start = (safePage.value - 1) * pageSize.value
  return basePosts.value.slice(start, start + pageSize.value)
})

function pageHref(page: number): string {
  const params = new URLSearchParams()
  if (activeTag.value) params.set('tag', activeTag.value)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return withBase(`/blogs/${query ? `?${query}` : ''}`)
}

function setTag(tag: string): void {
  activeTag.value = tag
  currentPage.value = 1
  // 用 replaceState 同步 URL，避免标签切换污染浏览历史
  window.history.replaceState(window.history.state, '', pageHref(1))
}

function goToPage(page: number): void {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  window.history.pushState(window.history.state, '', pageHref(page))
}
</script>

<style scoped>
.post-list {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 28px 24px 64px;
}

.list-header {
  margin-bottom: 28px;
}

.list-title-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.list-body {
  display: flex;
  align-items: flex-start;
  gap: 32px;
}

/* 年份侧边时间轴：贯穿整个内容区左侧 */
.year-sidebar {
  flex-shrink: 0;
  width: 168px;
  position: sticky;
  top: 88px;
  align-self: flex-start;
  max-height: calc(100vh - 104px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--shen-radius);
  background: var(--vp-c-bg-soft);
}

.year-sidebar-title {
  margin: 0 4px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.year-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 7px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  font-family: inherit;
  transition: background-color 0.2s, color 0.2s;
}

.year-item:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.year-item.active {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.year-name {
  font-size: 0.875rem;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.year-count {
  font-size: 0.75rem;
  opacity: 0.7;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

/* 右侧内容区 */
.card-area {
  flex: 1;
  min-width: 0;
}

@media (max-width: 768px) {
  .list-body {
    flex-direction: column;
    gap: 20px;
  }

  .year-sidebar {
    width: 100%;
    position: static;
    max-height: none;
    overflow-y: visible;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 6px;
  }

  .year-sidebar-title {
    width: 100%;
  }

  .year-item {
    width: auto;
  }
}

.list-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.list-count {
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
}

.tag-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.tag-chip {
  padding: 4px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: transparent;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background-color 0.2s;
}

.tag-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.tag-chip.active {
  border-color: transparent;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.post-items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.post-link {
  display: block;
  padding: 18px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition: border-color 0.2s, transform 0.2s;
}

.post-link:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
  text-decoration: none;
}

.post-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}

.post-title {
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 600;
  line-height: 1.45;
  color: var(--vp-c-text-1);
}

.post-date {
  flex-shrink: 0;
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.post-description {
  margin: 10px 0 0;
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.post-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.post-meta {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.post-tag {
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 0.6875rem;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.post-empty {
  padding: 48px 0;
  text-align: center;
  color: var(--vp-c-text-3);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
}

.page-link {
  padding: 6px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color 0.2s, color 0.2s;
}

.page-link:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.page-link.disabled {
  opacity: 0.4;
  pointer-events: none;
}

.page-status {
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.page-number {
  min-width: 34px;
  text-align: center;
}

.page-number.active {
  border-color: transparent;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.page-ellipsis {
  padding: 0 4px;
  color: var(--vp-c-text-3);
}

.page-jump {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
}

.page-jump-input {
  width: 52px;
  padding: 5px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.8125rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  text-align: center;
}

.page-jump-input:focus {
  outline: none;
  border-color: var(--vp-c-brand-1);
}

@media (max-width: 640px) {
  .pagination {
    flex-wrap: wrap;
    gap: 8px;
  }
}

@media (max-width: 640px) {
  .post-head {
    flex-direction: column;
    gap: 4px;
  }
}

@media (max-width: 640px) {
  .list-title-row {
    flex-wrap: wrap;
  }
}
</style>
