<template>
  <div class="post-list">
    <header class="list-header">
      <div class="list-title-row">
        <h2 class="list-title">文章</h2>
        <span class="list-count">{{ filteredPosts.length }} 篇</span>

        <!-- 视图切换：卡片 / 时间轴 -->
        <div v-if="showViewSwitch" class="view-switch" role="tablist" aria-label="视图切换">
          <button
            type="button"
            class="view-btn"
            :class="{ active: view === 'card' }"
            role="tab"
            :aria-selected="view === 'card'"
            @click="view = 'card'"
          >
            卡片
          </button>
          <button
            type="button"
            class="view-btn"
            :class="{ active: view === 'timeline' }"
            role="tab"
            :aria-selected="view === 'timeline'"
            @click="view = 'timeline'"
          >
            时间轴
          </button>
        </div>
      </div>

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
    </header>

    <!-- 卡片视图 -->
    <ul v-if="view === 'card' && pagePosts.length" class="post-items">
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

    <!-- 时间轴视图：按年份分组 -->
    <div v-else-if="view === 'timeline' && yearGroups.length" class="timeline">
      <section v-for="group in yearGroups" :key="group.year" class="timeline-year">
        <h3 class="timeline-year-title">{{ group.year }}</h3>
        <ol class="timeline-list">
          <li v-for="post in group.posts" :key="post.url" class="timeline-item">
            <time class="timeline-date" :datetime="post.date">{{ post.date }}</time>
            <a class="timeline-link" :href="withBase(post.url)">{{ post.title }}</a>
          </li>
        </ol>
      </section>
    </div>

    <p v-else class="post-empty">该标签下暂时没有文章。</p>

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
    /** 是否显示「卡片/时间轴」视图切换（博客列表页显示，首页不显示） */
    showViewSwitch?: boolean
  }>(),
  { showFilters: true, showPagination: true, showViewSwitch: false },
)

const { theme } = useData()
const route = useRoute()

const PAGE_SIZE = 12

const allPosts = posts as Post[]

/** 当前视图：'card' = 卡片列表；'timeline' = 按年份分组时间轴。 */
const view = ref<'card' | 'timeline'>('card')

const pageSize = computed(
  () => Number((theme.value as { pageSize?: number }).pageSize ?? PAGE_SIZE),
)

/** 当前激活的标签，来自 URL 查询参数 ?tag=xxx。 */
const activeTag = ref('')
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
  const parsed = Number.parseInt(params.get('page') ?? '1', 10)
  currentPage.value = Number.isFinite(parsed) && parsed > 0 ? parsed : 1
  view.value = params.get('view') === 'timeline' ? 'timeline' : 'card'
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
  if (!activeTag.value) return allPosts
  return allPosts.filter((post) => post.tags.includes(activeTag.value))
})

/** 时间轴视图数据：按年份分组（新→旧），组内按日期新→旧。 */
const yearGroups = computed(() => {
  const groups = new Map<string, Post[]>()
  for (const post of filteredPosts.value) {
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
  max-width: 760px;
  margin: 0 auto;
  padding: 0 24px 64px;
}

.list-header {
  margin-bottom: 24px;
}

.list-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.view-switch {
  display: inline-flex;
  margin-left: auto;
  padding: 3px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
}

.view-btn {
  padding: 5px 16px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.view-btn:hover {
  color: var(--vp-c-text-1);
}

.view-btn.active {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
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

/* ===== 时间轴视图 ===== */
.timeline {
  margin-top: 8px;
}

.timeline-year {
  position: relative;
  padding-left: 28px;
}

.timeline-year + .timeline-year {
  margin-top: 28px;
}

.timeline-year::before {
  content: '';
  position: absolute;
  left: 7px;
  top: 6px;
  bottom: -6px;
  width: 2px;
  background: var(--vp-c-divider);
}

.timeline-year:last-child::before {
  bottom: 0;
}

.timeline-year-title {
  position: relative;
  margin: 0 0 12px;
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.timeline-year-title::before {
  content: '';
  position: absolute;
  left: -28px;
  top: 50%;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  box-shadow: 0 0 0 4px var(--vp-c-brand-soft);
  transform: translateY(-50%);
}

.timeline-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.timeline-item {
  display: flex;
  align-items: baseline;
  gap: 16px;
  padding: 7px 0;
}

.timeline-date {
  flex-shrink: 0;
  width: 56px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.timeline-link {
  font-size: 0.9375rem;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: color 0.2s;
}

.timeline-link:hover {
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

@media (max-width: 640px) {
  .view-switch {
    margin-left: 0;
  }

  .list-title-row {
    flex-wrap: wrap;
  }
}
</style>
