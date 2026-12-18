<template>
  <header class="article-header">
    <h1 class="article-title">{{ title }}</h1>

    <div v-if="date || readingTime > 0 || tags.length" class="article-meta">
      <time class="meta-item" :datetime="date">
        <svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        {{ formattedDate }}
      </time>

      <span v-if="readingTime > 0" class="meta-item">
        <svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        约 {{ readingTime }} 分钟
      </span>

      <span v-if="tags.length" class="article-tags">
        <a
          v-for="tag in tags"
          :key="tag"
          class="tag"
          :href="withBase(`/tags/${encodeURIComponent(tag)}.html`)"
        >
          {{ tag }}
        </a>
      </span>
    </div>

    <p v-if="description" class="article-description">{{ description }}</p>
  </header>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { page } = useData()

const title = computed(() => page.value.title ?? '')
const date = computed(() => String(page.value.frontmatter.date ?? ''))
const description = computed(() => String(page.value.frontmatter.description ?? ''))
const tags = computed<string[]>(() => {
  const raw = page.value.frontmatter.tags
  return Array.isArray(raw) ? raw.map(String) : []
})

/** 阅读时长在构建期写入 frontmatter，缺失时回退为 0。 */
const readingTime = computed(() => Number(page.value.frontmatter.readingTime ?? 0))

const formattedDate = computed(() => {
  if (!date.value) return ''
  const parsed = new Date(date.value)
  if (Number.isNaN(parsed.getTime())) return date.value
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`
})
</script>

<style scoped>
.article-header {
  margin-bottom: 28px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.article-title {
  margin: 0 0 14px;
  font-size: clamp(1.75rem, 4vw, 2.4rem);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  text-wrap: balance;
  color: var(--vp-c-text-1);
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.meta-icon {
  width: 14px;
  height: 14px;
  opacity: 0.7;
}

.article-tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.75rem;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  text-decoration: none;
  transition: background-color 0.2s;
}

.tag:hover {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.article-description {
  margin: 16px 0 0;
  font-size: 0.9375rem;
  line-height: 1.7;
  text-wrap: pretty;
  color: var(--vp-c-text-2);
}
</style>
