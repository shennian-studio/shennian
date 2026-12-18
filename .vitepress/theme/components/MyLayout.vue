<template>
  <Layout>
    <!-- 文章页：标题与元信息 -->
    <template #doc-before>
      <ArticleHeader />
    </template>

    <!-- 文章页底部：上下篇 + 评论 -->
    <template #doc-after>
      <ArticleNav />
      <Comments />
    </template>

    <!-- 首页 hero（只在真正的首页显示，博客列表页不显示） -->
    <template #home-hero-before>
      <HomeHero v-if="isHome" />
    </template>

    <!-- 首页：最近文章；博客列表页：完整列表 + 分页 + 年份侧边时间轴 -->
    <template #home-features-after>
      <PostList v-if="isHome" heading="最新文章" :limit="6" :show-filters="false" :show-pagination="false" />
      <PostList v-else show-year-sidebar />
    </template>
  </Layout>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ArticleHeader from './ArticleHeader.vue'
import ArticleNav from './ArticleNav.vue'
import Comments from './Comments.vue'
import HomeHero from './HomeHero.vue'
import PostList from './PostList.vue'

const { Layout } = DefaultTheme
const { page } = useData()

const isHome = computed(() => page.value.relativePath === 'index.md')
</script>
