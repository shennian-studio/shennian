#!/usr/bin/env python3
"""
为 posts/*.md 批量补齐 frontmatter 的 description 与 tags。

规则：
- description：取正文第一段可用文字（跳过标题/代码/表格/引用/列表），截断到 140 字。
- tags：按固定关键词规则匹配正文，命中即打标；每篇最多 5 个标签。

用法：
  python3 scripts/apply-frontmatter.py            # 预览将要做的修改
  python3 scripts/apply-frontmatter.py --write    # 实际写入
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / 'posts'

# 标签规则：(标签, 匹配正则)。按顺序匹配，正文命中即打标。
# 正则要足够具体，否则文档正文里顺带提一句就会误判。
TAG_RULES: list[tuple[str, str]] = [
    ('Go', r'\bGo\s+(1\.\d+|语言|并发|模块|gofmt)|go\.mod|\bgolang\b|\bgo build\b|\bgo test\b'),
    ('Python', r'\bPython\s*(3|脚本|代码|开发)|\.py\b|python3?\s|pytest|pip\s+install'),
    ('Java', r'\bJava\s*(8|11|17|21|微服务|单体)|Spring\s*(Boot|Cloud)|MyBatis|\.java\b|maven'),
    ('TypeScript', r'\bTypeScript\b|\.ts\b|tsconfig|\btsx\b'),
    ('Vue', r'\bVue\s*(3|2)?\b|Nuxt|\.vue\b|vitepress'),
    ('React', r'\bReact\b|\bjsx\b|\btsx\b|useState|useEffect'),
    ('Linux', r'\bLinux\b|systemd|\.service\b|/etc/|/proc/|bash|shell脚本|apt\s|yum\s'),
    ('Android', r'\bAndroid\b|\badb\b|init\.rc|build\.prop|\bapk\b|\.smali'),
    ('内核', r'内核|kernel|boot\.img|\bdtb\b|u-?boot|内核补丁|\.ko\b'),
    ('ARM', r'\bARM\b|aarch64|arm64|armv7|ZX2967|ARMv'),
    ('Docker', r'\bDocker\b|[Dd]ockerfile|docker\s+compose|docker-compose|镜像构建'),
    ('Kubernetes', r'\bk3s\b|\bK8s\b|\bKubernetes\b|kubectl|IngressRoute|kustomize'),
    ('数据库', r'PostgreSQL|\bMySQL\b|SQLite|数据库|\bschema\b|\bSQL\b|建表|索引优化'),
    ('Redis', r'\bRedis\b|redis-cli'),
    ('消息队列', r'NATS|JetStream|\bKafka\b|RocketMQ|消息队列'),
    ('gRPC', r'\bgRPC\b|protobuf|\.proto\b'),
    ('后端服务', r'后端服务|服务端|微服务|接口设计|\bAPI\b|endpoint|handler|中间件'),
    ('前端', r'前端|组件库|页面组件|\bCSS\b|Tailwind|响应式|打包构建'),
    ('部署', r'部署|发布流程|容器化|上线|回滚'),
    ('可观测性', r'监控|日志收集|链路追踪|OpenTelemetry|OTel|Prometheus|指标采集|trace_id'),
    ('测试', r'单元测试|集成测试|覆盖率|vitest|playwright|e2e\s*测试|测试用例'),
    ('CI/CD', r'GitHub Actions|\.github/workflows|\bCI\b|流水线|pipeline\s*编排'),
    ('AI', r'\bAI\b|大模型|\bLLM\b|\bGPT\b|Claude|DeepSeek|Qwen|提示词'),
    ('Agent', r'\bAgent\b|\bMCP\b|智能体|工具调用'),
    ('网络', r'网络协议|代理池|\bproxy\b|TLS|DNS|\bHTTP2?\b|ECH|抓包'),
    ('安全', r'安全加固|鉴权|认证机制|密钥管理|secret|\bWAF\b|脱敏'),
    ('性能', r'性能优化|性能瓶颈|压测|吞吐量|\b延迟\b|内存占用|\bCPU\s*占用'),
    ('重构', r'重构|架构迁移|服务拆分|代码收敛|拆分治理'),
    ('踩坑', r'踩坑|排查过程|问题定位|失败原因|故障复盘|事故'),
]

MAX_TAGS = 5
MAX_DESCRIPTION = 140

FRONTMATTER_RE = re.compile(r'^---\n(.*?)\n---\n', re.DOTALL)


def split_frontmatter(text: str) -> tuple[str, str]:
    """返回 (frontmatter 原文, 正文)。没有 frontmatter 时返回 ('', 全文)。"""
    match = FRONTMATTER_RE.match(text)
    if not match:
        return '', text
    return match.group(1), text[match.end():]


def parse_fields(frontmatter: str) -> dict[str, str]:
    """极简解析：只处理顶层的 key: value（值可含引号）。"""
    fields: dict[str, str] = {}
    for line in frontmatter.split('\n'):
        if not line or line.startswith((' ', '\t', '#', '-')):
            continue
        if ':' not in line:
            continue
        key, _, value = line.partition(':')
        fields[key.strip()] = value.strip().strip('"\'')
    return fields


def make_description(body: str, fallback: str) -> str:
    """取正文第一段可用文字。"""
    in_code = False
    for raw_line in body.split('\n'):
        line = raw_line.strip()

        if line.startswith('```') or line.startswith('~~~'):
            in_code = not in_code
            continue
        if in_code or not line:
            continue

        # 跳过标题、表格、引用、列表、图片、分割线
        if re.match(r'^(#{1,6}\s|>|\||[-*+]\s|\d+\.\s|---+$|<)', line):
            continue

        cleaned = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', line)
        cleaned = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', cleaned)
        cleaned = re.sub(r'[*_`~]', '', cleaned).strip()

        if len(cleaned) >= 10:
            return cleaned if len(cleaned) <= MAX_DESCRIPTION else cleaned[:MAX_DESCRIPTION] + '…'

    return fallback


def make_tags(body: str) -> list[str]:
    tags: list[str] = []
    haystack = body[:6000]
    for tag, pattern in TAG_RULES:
        if re.search(pattern, haystack, re.IGNORECASE):
            tags.append(tag)
        if len(tags) >= MAX_TAGS:
            break
    return tags


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true', help='实际写入文件')
    args = parser.parse_args()

    changed = 0
    total = 0

    for path in sorted(POSTS.glob('*.md')):
        total += 1
        text = path.read_text('utf-8')
        frontmatter, body = split_frontmatter(text)
        fields = parse_fields(frontmatter)

        title = fields.get('title', path.stem)
        description = fields.get('description') or make_description(body, title)
        tags = make_tags(body)

        if fields.get('description') == description and fields.get('tags') == tags:
            continue

        changed += 1
        print(f'{path.name}  tags={tags}')

        if not args.write:
            continue

        lines = frontmatter.split('\n') if frontmatter else []
        kept = [line for line in lines if not re.match(r'^(description|tags):', line)]
        # description 放在 date 之后，tags 放在最后
        insert_at = len(kept)
        for index, line in enumerate(kept):
            if line.startswith('date:'):
                insert_at = index + 1
                break
        kept.insert(insert_at, 'description: ' + json.dumps(description, ensure_ascii=False))
        if tags:
            kept.append('tags: [' + ', '.join(json.dumps(tag, ensure_ascii=False) for tag in tags) + ']')

        new_text = '---\n' + '\n'.join(kept) + '\n---\n' + body
        path.write_text(new_text, 'utf-8')

    print(f'\n共 {total} 篇，需更新 {changed} 篇' + ('（已写入）' if args.write else '（预览模式）'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
