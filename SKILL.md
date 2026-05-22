---
name: harmonyos-doc-lookup
description: |
  HarmonyOS 开发文档知识库查阅 Skill。

  【自动触发条件——出现以下任一信号时立即加载本 Skill，无需用户显式说明】

  意图信号（中文）：
  - 查鸿蒙文档 / 鸿蒙开发 / HarmonyOS开发
  - ArkTS / ArkUI / .ets文件
  - DevEco Studio / module.json5 / oh-package.json5
  - UIAbility / Stage模型 / 组件生命周期
  - @State / @Prop / @Link / @Provide / @Consume
  - Navigation / Tabs / Swiper / WaterFlow
  - HTTP请求 / 网络请求 / 数据持久化

  Trigger: HarmonyOS, ArkTS, ArkUI, .ets, DevEco Studio, module.json5, oh-package.json5
metadata:
  version: "0.1.0"
---

# HarmonyOS Doc Lookup Skill

## 前置检查

在开始前，检查环境就绪状态：

```bash
bash ~/.agents/skills/harmonyos-doc-lookup/scripts/check-deps.sh
```

- **Node.js 18+**：必需（用于 TypeScript 执行）
- **npm/npx**：必需（用于安装依赖和运行脚本）

## 使用场景

本 Skill 提供 HarmonyOS 开发文档的本地知识库查阅功能，适用于：

- 快速查阅 HarmonyOS API 文档
- 浏览鸿蒙开发指南目录
- 离线访问开发文档（需先更新知识库）

## 查询方式

### 1. 目录浏览

浏览 HarmonyOS 文档的目录结构：

```bash
# 查看目录树
cat ~/.agents/skills/harmonyos-doc-lookup/docs/catalog-tree.json | jq .
```

### 2. ID 查询

根据文档 ID 直接获取内容：

```bash
# 获取特定文档
cat ~/.agents/skills/harmonyos-doc-lookup/docs/{objectId}.md
```

### 3. 关键词搜索

在本地知识库中搜索：

```bash
# 搜索包含关键词的文档
grep -r "关键词" ~/.agents/skills/harmonyos-doc-lookup/docs/
```

## 更新机制

本 Skill 使用增量更新策略，只更新变化的文档：

```bash
# 更新知识库
npx tsx ~/.agents/skills/harmonyos-doc-lookup/scripts/update-all.ts
```

更新流程：
1. 获取最新的目录树结构
2. 对比文档 hash，识别变化的文档
3. 仅下载和转换变化的文档
4. 更新 manifest.json 记录

## 输出格式

文档以 Markdown 格式存储，包含：

- 标题和章节结构
- 代码示例（保留语法高亮标记）
- 链接（保留原始 URL）
- 图片（保留链接，不下载到本地）

## 示例

### 查阅 UIAbility 生命周期

```bash
# 1. 查找相关文档
grep -l "UIAbility" ~/.agents/skills/harmonyos-doc-lookup/docs/*.md

# 2. 阅读文档
cat ~/.agents/skills/harmonyos-doc-lookup/docs/start-with-ets-stage.md
```

### 更新知识库

```bash
# 检查依赖
bash ~/.agents/skills/harmonyos-doc-lookup/scripts/check-deps.sh

# 执行更新
npx tsx ~/.agents/skills/harmonyos-doc-lookup/scripts/update-all.ts
```

## 相关脚本

- `scripts/fetch-docs.ts` - 文档抓取客户端
- `scripts/html-to-markdown.ts` - HTML 转 Markdown 转换器
- `scripts/update-kb.ts` - 增量更新逻辑
- `scripts/update-all.ts` - 主更新入口
- `scripts/check-deps.sh` - 依赖检查
- `scripts/self-test.sh` - 自测试
