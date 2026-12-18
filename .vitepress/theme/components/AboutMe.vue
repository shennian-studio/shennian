<template>
  <div class="about">
    <div class="about-card">
      <img class="about-avatar" src="/avator.png" width="104" height="104" alt="深念" />

      <h1 class="about-name">{{ siteName }}</h1>
      <p class="about-bio">{{ tagline }}</p>

      <div class="about-stats">
        <div class="stat">
          <span class="stat-value">{{ postCount }}</span>
          <span class="stat-label">篇文章</span>
        </div>
        <div class="stat">
          <span class="stat-value">{{ tagCount }}</span>
          <span class="stat-label">个标签</span>
        </div>
      </div>

      <div v-if="socialLinks.length" class="about-links">
        <a
          v-for="link in socialLinks"
          :key="link.link"
          class="about-link"
          :href="link.link"
          :aria-label="link.ariaLabel"
          target="_blank"
          rel="noreferrer"
        >
          {{ link.ariaLabel }}
        </a>
      </div>
    </div>

    <section class="about-section">
      <h2 class="section-title">关于这个博客</h2>
      <p class="section-text">
        这里主要记录我自己的折腾、踩坑与调试过程。
        内容以真实项目遇到的问题为主：怎么定位、怎么修复、踩了哪些坑、以及最后沉淀下来的结论。
      </p>
      <p class="section-text">
        文章大多来自真实项目，所以更偏工程记录而不是教程。如果某篇对你有帮助，欢迎在评论区交流。
      </p>
    </section>

    <section class="about-section">
      <h2 class="section-title">技术栈</h2>
      <ul class="stack-list">
        <li v-for="item in stack" :key="item.name" class="stack-item">
          <span class="stack-name">{{ item.name }}</span>
          <span class="stack-desc">{{ item.desc }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import { posts } from '../usePosts'
import type { Post } from '../types'

interface SocialLink {
  link: string
  ariaLabel?: string
}

const { theme } = useData()

const siteName = computed(() => (theme.value as { siteName?: string }).siteName ?? '深念')
const tagline = computed(
  () =>
    (theme.value as { tagline?: string }).tagline ??
    '记录自己的折腾踩坑调试。',
)

const socialLinks = computed<SocialLink[]>(
  () => ((theme.value as { socialLinks?: SocialLink[] }).socialLinks ?? []) as SocialLink[],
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

const stack = [
  { name: 'Go', desc: '后端服务、网关与 CLI 工具' },
  { name: 'Vue 3 + VitePress', desc: '博客前端与内容站点' },
  { name: 'Docker / k3s', desc: '容器化与集群部署' },
  { name: 'AI 工具链', desc: 'Agent、MCP 与本地模型' },
]
</script>

<style scoped>
.about {
  max-width: 680px;
  margin: 0 auto;
  padding: 48px 24px 72px;
}

.about-card {
  padding: 32px 28px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
  text-align: center;
}

.about-avatar {
  display: block;
  margin: 0 auto;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  border: 2px solid var(--vp-c-brand-1);
  box-shadow: 0 0 0 6px var(--vp-c-brand-soft);
  object-fit: cover;
}

.about-name {
  margin: 16px 0 6px;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.about-bio {
  margin: 0 auto;
  max-width: 420px;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.about-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--vp-c-divider);
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.about-links {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.about-link {
  padding: 5px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: border-color 0.2s, color 0.2s, background-color 0.2s;
}

.about-link:hover {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.about-section {
  margin-top: 36px;
}

.section-title {
  margin: 0 0 10px;
  font-size: 1.0625rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.section-text {
  margin: 0 0 12px;
  font-size: 0.9375rem;
  line-height: 1.8;
  text-wrap: pretty;
  color: var(--vp-c-text-2);
}

.stack-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.stack-item {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 11px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.stack-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.stack-desc {
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
  text-align: right;
}

@media (max-width: 640px) {
  .stack-item {
    flex-direction: column;
    gap: 2px;
  }

  .stack-desc {
    text-align: left;
  }
}
</style>
