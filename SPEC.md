# Eden Editor — Spec v0.1

> AI-Native Rich Text Editor · Open Source

## 1. 产品定位

**Eden Editor** 是一个面向开发者的 **AI 原生富文本编辑器**。

不是又一个富文本组件，而是一个 **AI 优先** 的编辑体验：
- 编辑器本身做好文本编辑的本职工作
- AI 不是附加功能，而是融入编辑流程的 **一等公民**
- 开发者可以 5 分钟集成，也可以深度定制

**一句话**: "The editor that thinks with you."

## 2. 为什么做这个

### 市场现状
| 产品 | 问题 |
|------|------|
| Tiptap | 扩展生态强，但 AI 是付费功能（Tiptap Platform），且绑定 closed-source |
| Lexical (Meta) | 架构优秀但过于底层，无 AI 集成，学习曲线陡 |
| ProseMirror | 太底层，无 AI，文档差 |
| Slate.js | 维护不活跃，API 不稳定 |
| Notion-style 开源项目 | 大多 demo 级别，不生产可用 |

### Eden 的机会
- **开源 + AI-First** — 目前没有同时满足这两个条件的生产级编辑器
- **可插拔 AI** — 不绑定任何 AI provider，支持 OpenAI/Anthropic/智谱/本地模型
- **框架无关核心** — 核心是独立包，但提供 React/Vue 适配层

## 3. 技术选型

### 编辑器内核: **Lexical**
- ✅ Meta 出品，长期维护有保障
- ✅ 极简架构（无 DOM 依赖），自定义能力强
- ✅ 已有 Notion-like block editor、AI agent editor 官方示例
- ✅ 性能优秀，状态管理清晰（EditorState immutable）
- ✅ TypeScript 原生
- ❌ 生态不如 Tiptap 丰富 → Eden 补齐

### 为什么不选 Tiptap
- Tiptap AI 是 closed-source 付费功能
- 基于 ProseMirror，架构相对老旧
- 社区版 AI 能力有限

### 为什么不选 ProseMirror
- 太底层，开发效率低
- 无官方 AI 支持
- Schema 设计痛苦

## 4. 核心架构

```
eden-editor/
├── packages/
│   ├── core/           # Lexical 封装 + 扩展系统
│   ├── ai/             # AI 引擎层（provider 抽象 + 命令系统）
│   ├── react/          # React 适配（@eden/react-editor）
│   ├── vue/            # Vue 适配（@eden/vue-editor）
│   └── ui/             # 工具栏 + 组件（@eden/ui）
├── apps/
│   └── playground/     # 在线演示 + 开发调试
├── docs/               # 文档站
└── examples/           # 集成示例
```

### 包依赖关系
```
@eden/ui → @eden/ai → @eden/core
@eden/react-editor → @eden/ui → @eden/ai → @eden/core
@eden/vue-editor → @eden/ui → @eden/ai → @eden/core
```

## 5. AI 功能设计

### 5.1 AI Provider 抽象层

```typescript
interface EdenAIProvider {
  name: string;
  
  // 流式文本生成（续写/改写/翻译）
  streamComplete(prompt: string, options: CompletionOptions): AsyncGenerator<string>;
  
  // 非流式生成（摘要/提取）
  complete(prompt: string, options: CompletionOptions): Promise<string>;
  
  // 多模态（图片理解，可选实现）
  understandImage?(image: Blob, prompt: string): Promise<string>;
}
```

### 内置 Provider 实现
- `@eden/ai-openai` — OpenAI / Azure OpenAI
- `@eden/ai-anthropic` — Claude
- `@eden/ai-zhipu` — 智谱 GLM
- `@eden/ai-ollama` — 本地模型 (Ollama)

用户也可自行实现接口，完全可插拔。

### 5.2 核心 AI 命令

| 命令 | 触发方式 | 说明 |
|------|----------|------|
| **续写** | 选中文字后 Cmd+J / 工具栏按钮 | 基于上下文智能续写 |
| **改写** | 选中文字后改写面板 | 正式/轻松/简洁/专业/学术等风格 |
| **翻译** | 选中文字后翻译面板 | 流式翻译，保留格式 |
| **润色** | 选中文字后 Cmd+K | 修正语法 + 优化表达 |
| **扩写** | 选中文字后 /expand | 在原文基础上展开论述 |
| **缩写** | 选中文字后 /summarize | 提取核心观点 |
| **自定义命令** | /slash 命令 | 用户定义任意 AI 操作（prompt 模板） |

### 5.3 AI 上下文感知

编辑器自动构建 AI 上下文，无需用户手动描述：

```typescript
interface AIContext {
  // 选中的文字
  selectedText?: string;
  
  // 选中文字前后的上下文（前后各 500 字）
  surroundingText?: string;
  
  // 整个文档的结构化摘要
  documentOutline?: string;
  
  // 文档元信息
  metadata?: {
    title?: string;
    language: string;
    tags?: string[];
  };
}
```

AI 命令执行时自动注入上下文，用户不需要重复说明背景。

### 5.4 AI Block（高阶功能）

不仅仅是编辑文字，还能让 AI 生成结构化内容块：

- **AI 表格** — 描述数据需求，AI 生成表格
- **AI 代码块** — 自然语言描述，AI 生成代码并高亮
- **AI 列表** — 生成有序/无序/待办列表
- **AI 图片** — 描述场景，AI 生成图片并嵌入（接入 DALL-E/CogView）

## 6. 编辑器基础功能

### Block 编辑模式（Notion 风格）

- `/` 斜杠命令面板（快速插入 block）
- 拖拽排序 block
- Block 类型：段落、标题(h1-h3)、列表、代码块、引用、分割线、图片、表格、待办、数学公式

### 工具栏

- Bubble Toolbar（选中文本时浮出）
- Block Menu（block 左侧悬停出现）
- Top Toolbar（可选，固定顶部）

### 快捷键

| 快捷键 | 功能 |
|--------|------|
| Cmd+B/I/U/S | 加粗/斜体/下划线/删除线 |
| Cmd+K | AI 润色 |
| Cmd+J | AI 续写 |
| Cmd+Shift+C | 代码块 |
| / | 斜杠命令 |
| Tab/Shift+Tab | 缩进/反缩进 |

## 7. 技术实现

### Monorepo
- **pnpm workspaces** + **Turborepo**
- TypeScript strict mode
- Vitest 测试
- Changesets 版本管理

### 构建产物
- ESM + CJS dual package
- Tree-shakable
- Zero external runtime deps（core 和 ai 包）

### React 适配
- React 18/19 支持
- Headless 核心 + 可选 UI
- SSR 兼容（Next.js / Remix）

### 样式方案
- CSS-in-JS free → **CSS Variables + vanilla CSS**
- 提供 CSS variables 用于主题定制
- 内置 light/dark 主题

## 8. 开源策略

### License: **MIT**
- 完全自由，可商用
- 面向最大开发者群体
- 后续可通过 Pro 版本（高级 AI 功能、协作功能）盈利

### GitHub
- org: `ycbing`
- repo: `eden-editor`
- README 中英文双语

## 9. 分阶段交付

### Phase 1: MVP（2 周）
- [ ] Lexical core 封装
- [ ] Block 编辑器基础（段落/标题/列表/代码/引用/分割线）
- [ ] 斜杠命令面板
- [ ] AI provider 抽象层 + OpenAI 实现
- [ ] AI 续写 + 改写 + 润色（流式）
- [ ] Bubble toolbar
- [ ] React 适配
- [ ] Playground demo 站
- [ ] GitHub README + 基础文档

### Phase 2: 扩展（2 周）
- [ ] 智谱 / Anthropic / Ollama provider
- [ ] AI 翻译 + 扩写 + 缩写
- [ ] 自定义 AI 命令（prompt 模板）
- [ ] 表格 block
- [ ] 图片 block（上传 + URL）
- [ ] AI 上下文感知（自动构建 context）
- [ ] Dark theme
- [ ] Vue 适配

### Phase 3: 高阶（2 周）
- [ ] AI Block（AI 生成表格/代码块）
- [ ] 协作编辑（CRDT，基于 Yjs）
- [ ] Markdown 导入/导出
- [ ] 文档历史版本
- [ ] 本地存储（IndexedDB）
- [ ] CI/CD + npm 发布自动化

### Phase 4: 生态（持续）
- [ ] 插件系统（第三方扩展）
- [ ] VSCode extension
- [ ] 官网 + 文档站
- [ ] 示例项目（Next.js blog、Notion clone）
- [ ] 中文社区运营

## 10. 命名

- **项目名**: Eden Editor
- **npm scope**: `@eden-ui/`（如 `@eden-ui/core`、`@eden-ui/react`）
- **GitHub**: `ycbing/eden-editor`
- **Playground URL**: 暂定 `eden.craftmind.cn` 或 Vercel 部署

## 11. 与你现有项目的差异化

Eden Editor 和你现有项目（Shortify AI / Narrato AI / SketchToArt / CourseAI）不同：
- **那些是 SaaS 产品** → Eden Editor 是 **开源基础设施**
- **那些面向终端用户** → Eden Editor **面向开发者**
- **那些是全栈应用** → Eden Editor 是 **前端组件库**

这个项目能提升你的技术品牌影响力（开源 star → 个人影响力），同时 AI 编辑器能力也可以反哺到你的 SaaS 产品中。

---

**Status: Draft** — 待你审阅后确认，确认后启动 Phase 1。
