# 深念 · 个人技术博客

基于 **VitePress + Vue 3** 的纯静态个人博客，构建产物可直接部署到 GitHub Pages 或 Cloudflare Pages。

## 目录结构

```text
.
├── index.md                 首页（hero + 最近文章）
├── about.md                 关于页
├── blogs/index.md           文章列表（标签筛选 + 分页）
├── notes/
│   ├── index.md             摘录页（页面壳）
│   └── quotes.md            摘录数据（## 分类、> 句子 —— 出处）
├── tags/
│   ├── [tag].md             标签页模板
│   └── [tag].paths.ts       构建期生成每个标签的静态路由
├── posts/                   文章（Markdown）
├── public/                  静态资源
├── scripts/                 内容维护脚本
└── .vitepress/
    ├── config.ts            站点配置
    └── theme/
        ├── index.ts         主题入口
        ├── custom.css       设计令牌与基础排版
        ├── types.ts         内容与主题类型
        ├── rss.ts           RSS / Atom / JSON Feed
        ├── usePosts.ts      文章数据入口
        ├── useQuotes.ts     摘录数据入口
        ├── data/
        │   ├── posts.ts         文章元数据 loader 工厂
        │   ├── posts.data.ts    VitePress data loader
        │   ├── notes.data.ts    摘录解析 loader
        │   └── ...
        └── components/      业务组件
```

## 开发

要求 Node `>=24.14.0`、pnpm 12。

```bash
pnpm install
pnpm dev            # 本地开发
pnpm typecheck      # vue-tsc 类型检查
pnpm build          # 构建静态产物到 .vitepress/dist
pnpm preview        # 预览构建产物
pnpm check          # typecheck + build
```

## 内容约定

文章放在 `posts/`，frontmatter 至少包含：

```yaml
---
title: 文章标题
date: 2026-09-17
description: 一段摘要
tags: ["Go", "Linux"]
---
```

- `description` 与 `tags` 可以由 `scripts/apply-frontmatter.py` 批量补齐。
- 文章正文里的第一个 H1 如果与 `title` 一致，构建时会自动移除，避免标题重复。
- `posts/README.md`、`posts/SKILL.md` 作为内部文档，不发布为站点页面。
- 摘录写在 `notes/quotes.md`：用 `## 分类` 分组，每条写成 `> 句子 —— 出处`（出处可省略）。
  `notes/quotes.md` 只作为数据源，不单独生成页面。

## 部署

构建产物是完全静态的 HTML/CSS/JS，不需要任何服务端运行时。

```bash
# GitHub Pages（base=/shennian/）
./deploy-gh.sh

# Cloudflare Pages（base=/）
./deploy-cf.sh
```

RSS / 绝对链接的站点地址通过 `SITE_URL` 环境变量覆盖，默认值为
`https://shennian-studio.github.io/shennian/`。

## 技术栈

- VitePress 1.6.x
- Vue 3 + TypeScript
- VitePress 本地搜索
- RSS / Atom / JSON Feed
- utterances（GitHub Issues 评论，无需在前端保存密钥）
- Lucide 风格的内联 SVG 图标（无图标库依赖）
