<template>
  <div class="tag-page">
    <header class="tag-header">
      <h1 class="tag-title">
        <span class="tag-hash">#</span>{{ tag }}
      </h1>
      <p class="tag-count">{{ tagPosts.length }} 篇文章</p>
    </header>

    <ul v-if="tagPosts.length" class="post-items">
      <li v-for="post in tagPosts" :key="post.url" class="post-item">
        <a class="post-link" :href="withBase(post.url)">
          <div class="post-head">
            <h2 class="post-title">{{ post.title }}</h2>
            <time class="post-date" :datetime="post.date">{{ post.date }}</time>
          </div>

          <p v-if="post.description" class="post-description">{{ post.description }}</p>

          <div class="post-foot">
            <span v-if="post.readingTime" class="post-meta">约 {{ post.readingTime }} 分钟</span>
          </div>
        </a>
      </li>
    </ul>

    <p v-else class="post-empty">该标签下暂时没有文章。</p>

    <a class="back-link" :href="withBase('/blogs/')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      返回文章列表
    </a>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { posts } from '../usePosts'
import type { Post } from '../types'

const { page } = useData()

const tag = computed(() => String(page.value.params?.tag ?? ''))

const tagPosts = computed(() => {
  const current = tag.value
  return (posts as Post[]).filter((post) => post.tags.includes(current))
})
</script>

<style scoped>
.tag-page {
  max-width: 760px;
  margin: 0 auto;
  padding: 0 24px 64px;
}

.tag-header {
  margin-bottom: 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.tag-title {
  margin: 0;
  font-size: clamp(1.6rem, 4vw, 2.1rem);
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.tag-hash {
  color: var(--vp-c-brand-1);
}

.tag-count {
  margin: 8px 0 0;
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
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
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.post-meta {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.post-empty {
  padding: 48px 0;
  text-align: center;
  color: var(--vp-c-text-3);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 28px;
  font-size: 0.875rem;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.back-link svg {
  width: 14px;
  height: 14px;
}

@media (max-width: 640px) {
  .post-head {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
