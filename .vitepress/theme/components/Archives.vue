<template>
  <div class="archives">
    <section v-for="group in yearGroups" :key="group.year" class="year-group">
      <h2 class="year-title">{{ group.year }}</h2>

      <ul class="archive-list">
        <li v-for="post in group.posts" :key="post.url" class="archive-item">
          <a class="archive-link" :href="withBase(post.url)">
            <time class="archive-date" :datetime="post.date">{{ post.date.slice(5) }}</time>
            <span class="archive-title">{{ post.title }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { posts } from '../usePosts'
import type { Post } from '../types'

interface YearGroup {
  year: string
  posts: Post[]
}

const allPosts = posts as Post[]

const yearGroups = computed<YearGroup[]>(() => {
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
</script>

<style scoped>
.archives {
  max-width: 760px;
  margin: 0 auto;
  padding: 0 24px 64px;
}

.year-group {
  margin-bottom: 36px;
}

.year-title {
  margin: 0 0 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.archive-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.archive-item + .archive-item {
  border-top: 1px solid var(--vp-c-divider);
}

.archive-link {
  display: flex;
  align-items: baseline;
  gap: 16px;
  padding: 10px 4px;
  text-decoration: none;
  transition: color 0.2s;
}

.archive-link:hover {
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.archive-date {
  flex-shrink: 0;
  width: 56px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.archive-title {
  font-size: 0.9375rem;
  color: var(--vp-c-text-1);
}
</style>
