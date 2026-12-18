<template>
  <div class="home-hero">
    <div class="hero-inner">
      <img class="hero-avatar" src="/avator.png" width="96" height="96" alt="深念" />

      <h1 class="hero-title">{{ siteName }}</h1>
      <p class="hero-subtitle">{{ tagline }}</p>

      <div class="hero-actions">
        <a class="hero-button primary" :href="withBase('/blogs/')">浏览文章</a>
        <a class="hero-button" :href="withBase('/blogs/#year-sidebar')">时间轴</a>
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
  padding: 48px 24px 36px;
  text-align: center;
}

.hero-inner {
  max-width: 680px;
  margin: 0 auto;
}

.hero-avatar {
  display: block;
  margin: 0 auto;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  border: 2px solid var(--vp-c-brand-1);
  box-shadow: 0 0 0 6px var(--vp-c-brand-soft);
  object-fit: cover;
}

.hero-title {
  margin: 22px 0 6px;
  font-size: clamp(1.875rem, 4vw, 2.375rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.hero-subtitle {
  margin: 0 auto;
  max-width: 420px;
  font-size: 0.9375rem;
  line-height: 1.7;
  text-wrap: pretty;
  color: var(--vp-c-text-2);
}

.hero-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}

.hero-button {
  padding: 9px 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color 0.2s, background-color 0.2s, transform 0.2s, box-shadow 0.2s;
}

.hero-button:hover {
  border-color: var(--vp-c-brand-1);
  text-decoration: none;
  transform: translateY(-1px);
  box-shadow: var(--shen-shadow-sm);
}

.hero-button.primary {
  border-color: transparent;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
  box-shadow: 0 2px 8px color-mix(in srgb, var(--vp-c-brand-1) 24%, transparent);
}

.hero-button.primary:hover {
  background: var(--vp-c-brand-2);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--vp-c-brand-1) 30%, transparent);
}

.hero-stats {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 44px;
  margin: 32px 0 0;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
}

.stat {
  text-align: center;
}

.stat dt {
  font-size: 0.75rem;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-3);
}

.stat dd {
  margin: 3px 0 0;
  font-size: 1.125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
}
</style>
