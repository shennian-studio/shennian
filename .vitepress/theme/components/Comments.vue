<template>
  <section class="comments" aria-label="评论">
    <h2 class="comments-title">评论</h2>
    <div ref="container" class="comments-container" />
    <p v-if="!enabled" class="comments-hint">
      评论需要在 GitHub 登录后进行。
    </p>
  </section>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

/**
 * 评论使用 utterances（基于 GitHub Issues），不需要在前端暴露任何密钥。
 * 与旧的 Gitalk 不同，utterances 只用仓库坐标 + issue 标签，无需 clientSecret。
 */
const REPO = 'shennian-studio/shennian'
const LABEL = 'comment'

const { page, theme } = useData()
const container = ref<HTMLElement | null>(null)
const enabled = computed(() => (theme.value as { comments?: boolean }).comments !== false)

/** 记录最近一次渲染的 issue-term，避免重复注入脚本。 */
let renderedTerm = ''

function issueTerm(): string {
  return page.value.relativePath.replace(/\.md$/, '')
}

function render(): void {
  const el = container.value
  if (!el || !enabled.value) return

  const term = issueTerm()
  if (renderedTerm === term && el.childNodes.length > 0) return

  // 每次路由切换后重建 iframe，避免复用旧页面的评论实例
  el.replaceChildren()
  renderedTerm = term

  const script = document.createElement('script')
  script.src = 'https://utteranc.es/client.js'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.setAttribute('repo', REPO)
  script.setAttribute('issue-term', term)
  script.setAttribute('label', LABEL)
  script.setAttribute('theme', 'preferred-color-scheme')
  script.setAttribute('origin', window.location.origin)
  el.appendChild(script)
}

onMounted(render)

watch(
  () => page.value.relativePath,
  () => {
    renderedTerm = ''
    setTimeout(render, 0)
  },
)
</script>

<style scoped>
.comments {
  margin-top: 48px;
  padding-top: 28px;
  border-top: 1px solid var(--vp-c-divider);
}

.comments-title {
  margin: 0 0 16px;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.comments-container {
  min-height: 80px;
}

.comments-hint {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
}
</style>
