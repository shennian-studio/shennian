<template>
  <div class="home-hero">
    <div class="hero-inner">
      <img class="hero-avatar" src="/avator.png" width="96" height="96" alt="深念" />

      <h1 class="hero-title">{{ siteName }}</h1>
      <p class="hero-subtitle">{{ tagline }}</p>

      <div class="hero-actions">
        <a class="hero-button primary" :href="withBase('/blogs/')">浏览文章</a>
        <a class="hero-button" :href="withBase('/blogs/?view=timeline')">时间轴</a>
      </div>

      <dl class="hero-stats">
        <div class="stat">
          <dt>文章</dt>
          <dd>{{ postCount }}</dd>
        </div>
        <div class="stat">
          <dt>标签</dt>
          <dd>{{ tagCount }}</dd>
        </div>
        <div class="stat">
          <dt>最近更新</dt>
          <dd>{{ latestDate || '—' }}</dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { posts } from '../usePosts'
import type { Post } from '../types'

const { theme } = useData()

const siteName = computed(() => (theme.value as { siteName?: string }).siteName ?? '深念')
const tagline = computed(
  () =>
    (theme.value as { tagline?: string }).tagline ??
    '记录自己的折腾踩坑调试。',
)

const allPosts = posts as Post[]

const postCount = computed(() => allPosts.length)

const tagCount = computed(() => {
  const tags = new Set<string>()
  for (const post of allPosts) {
    for (const tag of post.tags) tags.add(tag)
  }
  return tags.size
})

const latestDate = computed(() => {
  if (!allPosts.length) return ''
  const latest = allPosts[0]
  return latest.date.slice(0, 10)
})
</script>

<style scoped>
.home-hero {
  padding: 56px 24px 40px;
  text-align: center;
}

.hero-inner {
  max-width: 680px;
  margin: 0 auto;
}

.hero-avatar {
  display: block;
  margin: 0 auto;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  border: 3px solid var(--vp-c-brand-1);
  object-fit: cover;
}

.hero-title {
  margin: 20px 0 8px;
  font-size: clamp(2rem, 5vw, 2.75rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.hero-subtitle {
  margin: 0 auto;
  max-width: 480px;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.hero-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

.hero-button {
  padding: 9px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color 0.2s, background-color 0.2s, transform 0.2s;
}

.hero-button:hover {
  border-color: var(--vp-c-brand-1);
  text-decoration: none;
  transform: translateY(-1px);
}

.hero-button.primary {
  border-color: transparent;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.hero-stats {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 32px;
  margin: 36px 0 0;
  padding-top: 24px;
  border-top: 1px solid var(--vp-c-divider);
}

.stat {
  text-align: center;
}

.stat dt {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.stat dd {
  margin: 4px 0 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
</style>
