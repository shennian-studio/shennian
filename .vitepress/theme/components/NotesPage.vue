<template>
  <div class="notes-page">
    <header class="notes-hero">
      <div class="hero-text">
        <span class="hero-kicker">古诗词 · 典籍 · 名言 · 台词</span>
        <h1 class="hero-title">
          摘录
          <span class="hero-seal" aria-hidden="true">摘</span>
        </h1>
        <p class="hero-desc">把喜欢的句子留在这里。闲时翻翻，或者随机遇一句。</p>
      </div>

      <div class="notes-search">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          v-model="keyword"
          type="text"
          placeholder="搜索句子、作者或出处…"
          aria-label="搜索摘录"
        />
        <button
          v-if="keyword"
          type="button"
          class="search-clear"
          aria-label="清除搜索"
          @click="keyword = ''"
        >
          ×
        </button>
      </div>
    </header>

    <div class="notes-layout">
      <aside class="notes-aside" aria-label="摘录分类">
        <div class="aside-title">分类</div>
        <button
          type="button"
          class="cat-item"
          :class="{ active: activeCategory === ALL }"
          @click="activeCategory = ALL"
        >
          <span class="cat-name">全部</span>
          <span class="cat-count">{{ allQuotes.length }}</span>
        </button>
        <button
          v-for="category in categories"
          :key="category.name"
          type="button"
          class="cat-item"
          :class="{ active: activeCategory === category.name }"
          @click="activeCategory = category.name"
        >
          <span class="cat-name">{{ category.name }}</span>
          <span class="cat-count">{{ category.count }}</span>
        </button>
        <div class="aside-note">共 {{ allQuotes.length }} 句</div>
      </aside>

      <main class="notes-main">
        <section v-if="featured && !keyword.trim()" class="daily" aria-label="每日一句">
          <div class="daily-head">
            <span class="daily-label">每日一句</span>
            <button type="button" class="daily-shuffle" @click="pickFeatured(true)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
              </svg>
              换一句
            </button>
          </div>
          <blockquote class="daily-quote">{{ featured.text }}</blockquote>
          <p v-if="featured.source" class="daily-source">—— {{ featured.source }}</p>
        </section>

        <div class="notes-toolbar">
          <h2 class="section-title">{{ sectionTitle }}</h2>
          <span class="section-count">{{ filtered.length }} 句</span>
        </div>

        <ul v-if="visible.length" class="quote-grid">
          <li v-for="quote in visible" :key="`${quote.text}-${quote.source}`" class="quote-card">
            <div class="quote-top">
              <span class="quote-cat">{{ quote.category }}</span>
              <button
                type="button"
                class="quote-copy"
                :class="{ copied: copiedText === quote.text }"
                :aria-label="copiedText === quote.text ? '已复制' : '复制句子'"
                @click="copyQuote(quote)"
              >
                <svg v-if="copiedText !== quote.text" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="m5 13 4 4L19 7" />
                </svg>
                {{ copiedText === quote.text ? '已复制' : '复制' }}
              </button>
            </div>
            <p class="quote-text">{{ quote.text }}</p>
            <p v-if="quote.source" class="quote-source">—— {{ quote.source }}</p>
          </li>
        </ul>

        <p v-else class="notes-empty">没有找到匹配的摘录，换个关键词试试。</p>

        <div v-if="remaining > 0" class="notes-more">
          <button type="button" class="more-button" @click="loadMore">再看 {{ nextBatch }} 句</button>
          <span class="more-hint">还剩 {{ remaining }} 句</span>
        </div>
      </main>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { quotes } from '../useQuotes'
import type { Quote } from '../types'

const PAGE_SIZE = 24
const ALL = '全部'

const allQuotes = quotes as Quote[]

const activeCategory = ref(ALL)
const keyword = ref('')
const visibleCount = ref(PAGE_SIZE)
const featured = ref<Quote | null>(allQuotes[0] ?? null)
const copiedText = ref('')

const categories = computed(() => {
  const counts = new Map<string, number>()
  for (const quote of allQuotes) {
    counts.set(quote.category, (counts.get(quote.category) ?? 0) + 1)
  }
  return [...counts.entries()].map(([name, count]) => ({ name, count }))
})

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return allQuotes.filter((quote) => {
    if (activeCategory.value !== ALL && quote.category !== activeCategory.value) return false
    if (!kw) return true
    return (
      quote.text.toLowerCase().includes(kw) ||
      quote.source.toLowerCase().includes(kw) ||
      quote.category.toLowerCase().includes(kw)
    )
  })
})

const visible = computed(() => filtered.value.slice(0, visibleCount.value))
const remaining = computed(() => Math.max(0, filtered.value.length - visible.value.length))
const nextBatch = computed(() => Math.min(PAGE_SIZE, remaining.value))

const sectionTitle = computed(() => {
  if (keyword.value.trim()) return '搜索结果'
  return activeCategory.value === ALL ? '全部摘录' : activeCategory.value
})

function poolForFeatured(): Quote[] {
  if (activeCategory.value !== ALL) {
    return allQuotes.filter((quote) => quote.category === activeCategory.value)
  }
  // 默认优先展示配置里的第一个分类（当前为古诗词），让首页第一眼更有诗词味
  const primary = categories.value[0]?.name
  const pool = primary ? allQuotes.filter((quote) => quote.category === primary) : []
  return pool.length ? pool : allQuotes
}

function pickFeatured(random: boolean): void {
  const pool = poolForFeatured()
  if (!pool.length) {
    featured.value = allQuotes[0] ?? null
    return
  }

  if (!random) {
    const day = Math.floor(Date.now() / 86_400_000)
    featured.value = pool[day % pool.length]
    return
  }

  let index = Math.floor(Math.random() * pool.length)
  if (pool.length > 1 && featured.value && pool[index].text === featured.value.text) {
    index = (index + 1) % pool.length
  }
  featured.value = pool[index]
}

function loadMore(): void {
  visibleCount.value += PAGE_SIZE
}

async function copyQuote(quote: Quote): Promise<void> {
  const payload = quote.source ? `${quote.text}\n—— ${quote.source}` : quote.text
  try {
    await navigator.clipboard.writeText(payload)
    markCopied(quote.text)
  } catch {
    // 非安全上下文（http）没有 clipboard API 时的兜底
    const textarea = document.createElement('textarea')
    textarea.value = payload
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    try {
      document.execCommand('copy')
      markCopied(quote.text)
    } catch {
      // 忽略复制失败
    }
    textarea.remove()
  }
}

function markCopied(text: string): void {
  copiedText.value = text
  window.setTimeout(() => {
    if (copiedText.value === text) copiedText.value = ''
  }, 1600)
}

watch([keyword, activeCategory], () => {
  visibleCount.value = PAGE_SIZE
})

watch(activeCategory, () => {
  pickFeatured(false)
})

onMounted(() => {
  pickFeatured(false)
})
</script>

<style scoped>
.notes-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 72px;
}

.notes-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px;
  padding-bottom: 28px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.hero-text {
  min-width: 0;
}

.hero-kicker {
  display: inline-block;
  margin-bottom: 10px;
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  color: var(--vp-c-brand-1);
}

.hero-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  font-family: var(--shen-serif);
  font-size: clamp(2rem, 4vw, 2.5rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-1);
}

.hero-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
  font-family: var(--shen-serif);
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1;
  transform: rotate(-3deg);
}

.hero-desc {
  margin: 10px 0 0;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.notes-search {
  display: flex;
  align-items: center;
  width: 320px;
  max-width: 100%;
  height: 42px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.notes-search:focus-within {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.search-icon {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  color: var(--vp-c-text-3);
}

.notes-search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 8px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 0.875rem;
  font-family: inherit;
}

.notes-search input::placeholder {
  color: var(--vp-c-text-3);
}

.search-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-2);
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
}

.search-clear:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.notes-layout {
  display: flex;
  align-items: flex-start;
  gap: 32px;
  margin-top: 28px;
}

.notes-aside {
  flex-shrink: 0;
  width: 172px;
  position: sticky;
  top: 88px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
}

.aside-title {
  margin: 2px 8px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.cat-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  font-family: inherit;
  transition: background-color 0.2s, color 0.2s;
}

.cat-item:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.cat-item.active {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.cat-name {
  font-family: var(--shen-serif);
  font-size: 0.9375rem;
  letter-spacing: 0.02em;
}

.cat-count {
  font-size: 0.75rem;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.aside-note {
  margin: 12px 8px 2px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.notes-main {
  flex: 1;
  min-width: 0;
}

.daily {
  position: relative;
  overflow: hidden;
  padding: 22px 28px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--vp-c-brand-1) 7%, var(--vp-c-bg-soft)),
    var(--vp-c-bg-soft) 55%
  );
}

.daily::before {
  content: '“';
  position: absolute;
  top: -24px;
  right: 18px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 140px;
  line-height: 1;
  color: var(--vp-c-brand-1);
  opacity: 0.08;
  pointer-events: none;
}

.daily-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.daily-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  color: var(--vp-c-text-3);
}

.daily-label::before {
  content: '';
  width: 18px;
  height: 1px;
  background: currentColor;
}

.daily-shuffle {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 0.75rem;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.daily-shuffle svg {
  width: 12px;
  height: 12px;
}

.daily-shuffle:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.daily-quote {
  position: relative;
  max-width: 680px;
  margin: 14px auto 0;
  font-family: var(--shen-serif);
  font-size: 1.3125rem;
  font-weight: 500;
  line-height: 1.85;
  letter-spacing: 0.02em;
  text-align: center;
  text-wrap: balance;
  color: var(--vp-c-text-1);
}

.daily-source {
  position: relative;
  margin: 10px 0 0;
  font-family: var(--shen-serif);
  font-size: 0.8125rem;
  text-align: center;
  color: var(--vp-c-text-3);
}

.notes-toolbar {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin: 28px 0 14px;
}

.section-title {
  margin: 0;
  font-family: var(--shen-serif);
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-1);
}

.section-count {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.quote-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.quote-card {
  display: flex;
  flex-direction: column;
  padding: 18px 20px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}

.quote-card:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-1px);
  box-shadow: var(--shen-shadow);
}

.quote-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.quote-cat {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.6875rem;
  letter-spacing: 0.12em;
  color: var(--vp-c-text-3);
}

.quote-cat::before {
  content: '';
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--vp-c-brand-2);
}

.quote-copy {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 0.6875rem;
  font-family: inherit;
  cursor: pointer;
  opacity: 0.55;
  transition: opacity 0.2s, background-color 0.2s, color 0.2s;
}

.quote-copy svg {
  width: 13px;
  height: 13px;
}

.quote-copy:hover {
  opacity: 1;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.quote-copy.copied {
  opacity: 1;
  color: var(--vp-c-brand-1);
}

.quote-text {
  margin: 10px 0 0;
  font-family: var(--shen-serif);
  font-size: 1.0625rem;
  font-weight: 400;
  line-height: 1.9;
  letter-spacing: 0.02em;
  text-wrap: pretty;
  color: var(--vp-c-text-1);
}

.quote-source {
  margin: 10px 0 0;
  font-family: var(--shen-serif);
  font-size: 0.8125rem;
  line-height: 1.6;
  text-align: right;
  color: var(--vp-c-text-3);
}

.notes-empty {
  margin: 32px 0;
  padding: 32px 16px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 14px;
  font-size: 0.875rem;
  text-align: center;
  color: var(--vp-c-text-3);
}

.notes-more {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin-top: 24px;
}

.more-button {
  padding: 8px 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.8125rem;
  font-family: inherit;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background-color 0.2s;
}

.more-button:hover {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.more-hint {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

@media (max-width: 860px) {
  .notes-layout {
    flex-direction: column;
    gap: 18px;
  }

  .notes-aside {
    width: 100%;
    position: static;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 12px;
  }

  .aside-title {
    width: 100%;
    margin: 0 4px 4px;
  }

  .aside-note {
    width: 100%;
    margin: 4px 4px 0;
    padding-top: 10px;
  }

  .cat-item {
    width: auto;
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--vp-c-bg-alt);
  }

  .cat-count {
    margin-left: 2px;
  }
}

@media (max-width: 768px) {
  .quote-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .notes-page {
    padding: 24px 16px 56px;
  }

  .notes-hero {
    gap: 18px;
    padding-bottom: 22px;
  }

  .notes-search {
    width: 100%;
  }

  .daily {
    padding: 18px 18px 20px;
  }

  .daily-quote {
    font-size: 1.125rem;
  }

  .hero-seal {
    width: 24px;
    height: 24px;
    font-size: 0.8125rem;
  }

  .notes-toolbar {
    margin-top: 22px;
  }
}
</style>
