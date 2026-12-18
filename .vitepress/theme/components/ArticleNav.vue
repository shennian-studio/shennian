<template>
  <nav v-if="prev || next" class="article-nav" aria-label="上下篇文章">
    <a v-if="prev" class="article-nav-link prev" :href="withBase(prev.url)">
      <span class="nav-label">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        上一篇
      </span>
      <span class="nav-title">{{ prev.title }}</span>
    </a>
    <span v-else class="article-nav-spacer" />

    <a v-if="next" class="article-nav-link next" :href="withBase(next.url)">
      <span class="nav-label">
        下一篇
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </span>
      <span class="nav-title">{{ next.title }}</span>
    </a>
  </nav>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { posts } from '../usePosts'
import type { Post } from '../types'

const { page } = useData()

const allPosts = posts as Post[]

const currentIndex = computed(() => {
  const current = page.value.relativePath.replace(/\\/g, '/')
  return allPosts.findIndex((post) => post.url.endsWith(current.replace(/\.md$/, '.html')))
})

/** allPosts 已按日期倒序排列，因此上一篇是后一条，下一篇是前一条。 */
const prev = computed(() => {
  if (currentIndex.value < 0) return undefined
  return allPosts[currentIndex.value + 1]
})

const next = computed(() => {
  if (currentIndex.value < 0) return undefined
  return allPosts[currentIndex.value - 1]
})
</script>

<style scoped>
.article-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin: 40px 0 0;
  padding-top: 24px;
  border-top: 1px solid var(--vp-c-divider);
}

.article-nav-link {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}

.article-nav-link:hover {
  border-color: var(--vp-c-brand-1);
  text-decoration: none;
  transform: translateY(-1px);
  box-shadow: var(--shen-shadow);
}

.article-nav-link.next {
  text-align: right;
}

.nav-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.nav-label svg {
  width: 13px;
  height: 13px;
}

.nav-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--vp-c-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .article-nav {
    grid-template-columns: 1fr;
  }

  .article-nav-link.next {
    text-align: left;
  }

  .article-nav-link.next .nav-label {
    flex-direction: row-reverse;
    justify-content: flex-end;
  }
}
</style>
