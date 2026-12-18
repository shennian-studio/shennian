#!/usr/bin/env bash
# 深念博客一键部署到 Cloudflare Pages (deploy-cf.sh)
# 用法: ./deploy-cf.sh
set -e
cd "$(dirname "$0")"

SITE_URL="https://shennian.pages.dev/"
VITEPRESS_BASE="/"

echo "🔨 构建中..."
SITE_URL="${SITE_URL}" VITEPRESS_BASE="${VITEPRESS_BASE}" pnpm run build

echo "🚀 部署到 Cloudflare Pages (shennian)..."
wrangler pages deploy .vitepress/dist --project-name=shennian --branch=main --commit-dirty=true

echo "✅ 完成: https://shennian.pages.dev/"
