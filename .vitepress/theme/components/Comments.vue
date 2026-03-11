<template>
  <div id="gitalk-container"></div>
</template>

<script lang="ts" setup>
import 'gitalk/dist/gitalk.css'
import Gitalk from 'gitalk'
import { onContentUpdated } from 'vitepress'

function clearChildren(element: Element): void {
  while (element.lastElementChild) {
    element.removeChild(element.lastElementChild)
  }
}

onContentUpdated(() => {
  const container = document.querySelector<HTMLDivElement>('#gitalk-container')
  if (!container) return

  clearChildren(container)

  const gitalk = new Gitalk({
    clientID: 'a8430bf8a0464113ee24',
    clientSecret: '***REDACTED-GITALK-SECRET***',
    repo: 'blog-comments',
    owner: 'clark-cui',
    admin: ['clark-cui'],
    id: location.pathname.substring(0, 50),
    language: 'zh-CN',
    distractionFreeMode: true,
  })

  gitalk.render('gitalk-container')
})
</script>
