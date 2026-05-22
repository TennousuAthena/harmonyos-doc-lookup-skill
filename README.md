# HarmonyOS Doc Lookup

鸿蒙开发官方文档知识库查阅 Skill，支持本地存储和增量更新。

## 功能特性

- 📚 **本地知识库** - 891+ 篇鸿蒙开发文档，离线可用
- 🔄 **增量更新** - 基于 hash 对比，只更新变化的文档
- 📝 **Markdown 格式** - HTML 自动转换，保留代码高亮和链接
- 🖼️ **图片链接** - 保留原始 URL，不下载到本地
- 📂 **目录树结构** - 保留官方文档层级，便于浏览

## 快速开始

### 前置要求

- Node.js 18+
- npm/npx

### 安装

```bash
cd ~/.agents/skills/harmonyos-doc-lookup
npm install
```

### 使用方法

```bash
# 查阅文档
cat ~/.agents/skills/harmonyos-doc-lookup/docs/{文档ID}.md

# 搜索文档
grep -r "关键词" ~/.agents/skills/harmonyos-doc-lookup/docs/

# 更新知识库
npx tsx ~/.agents/skills/harmonyos-doc-lookup/scripts/update-all.ts
```

## 目录结构

```
harmonyos-doc-lookup/
├── SKILL.md                    # Skill 配置文件
├── package.json                # 依赖配置
├── scripts/
│   ├── fetch-docs.ts          # API 客户端
│   ├── fetch-catalog.ts       # 目录树获取
│   ├── html-to-markdown.ts    # HTML 转 Markdown
│   ├── update-kb.ts           # 增量更新逻辑
│   ├── update-all.ts          # 主更新入口
│   ├── check-deps.sh          # 依赖检查
│   └── self-test.sh           # 自测试
├── references/
│   ├── api-cookbook.md         # API 使用文档
│   └── metadata-schema.md     # 数据格式规范
└── docs/
    ├── manifest.json           # 文档索引
    ├── catalog-tree.json       # 目录树
    └── *.md                    # 文档内容
```

## API 端点

| 端点 | 用途 |
|------|------|
| `POST /getCatalogTree` | 获取目录树结构 |
| `POST /getDocumentById` | 根据 ID 获取文档 |

详见 [API Cookbook](references/api-cookbook.md)

## 更新策略

1. 获取最新目录树
2. 对比文档 hash，识别变化
3. 仅下载变化的文档
4. 更新 manifest.json

## 文档统计

- 目录树节点: 5326
- 已下载文档: 891+
- 支持格式: Markdown

## 许可证

MIT
