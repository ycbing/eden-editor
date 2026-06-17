# Eden Editor

**AI-Native 富文本编辑器** — 基于 Lexical + React 19 构建的现代化编辑器组件库。

> 智能写作，优雅排版。Eden 将 AI 能力深度融入编辑体验，让创作更高效。

## ✨ 特性

### 🤖 AI 深度集成
- **AI 续写** — 智能续写，保持风格一致
- **AI 改写** — 同义替换，换个说法
- **AI 润色** — 修正语法，提升表达
- **AI 翻译** — 中英双语互译
- **AI 扩写** — 丰富细节，展开论述
- **AI 总结** — 精炼摘要，提取要点
- **AI 语气调整** — 正式/随意/学术三种风格
- **SSE 流式输出** — 实时看到 AI 生成过程

### 📝 丰富的 Block 类型
- 段落、标题（H1-H3）
- 有序/无序列表
- 引用块、分割线
- 代码块（带语言标签）
- **Callout** — 带图标和背景色的提示块（💡💡⚠️🔴✅）
- **Toggle** — 可折叠的折叠面板

### 🎨 UI/UX
- **Bubble Toolbar** — 选中文字弹出格式工具栏
- **Slash Command** — 输入 `/` 唤出命令面板
- **暗色/亮色主题** — 一键切换
- **状态栏** — 字符统计、段落数、快捷键提示
- **瑞士设计风格** — 极简、克制、专业

## 🏗 架构

```
eden-editor/
├── packages/
│   ├── core/           # @eden-ui/core — Lexical 封装 + Block 系统 + 斜杠命令
│   ├── ai/             # @eden-ui/ai — AI Provider 抽象层 + OpenAI 实现 + 命令系统
│   ├── react-editor/   # @eden-ui/react-editor — React hooks + 组件
│   └── ui/             # @eden-ui/ui — BubbleToolbar + SlashCommandPanel + ThemeProvider
├── apps/
│   └── playground/     # 演示站（Next.js）
└── pnpm-workspace.yaml
```

### 包说明

| 包 | 说明 |
|---|---|
| `@eden-ui/core` | 核心 Lexical 封装。Block 注册系统、Slash 命令注册、内置 Node 类型 |
| `@eden-ui/ai` | AI 能力层。Provider 抽象接口、11 个内置 AI 命令、Prompt 构建器 |
| `@eden-ui/react-editor` | React 集成层。`useEdenEditor` hook、编辑器组件 |
| `@eden-ui/ui` | UI 组件。BubbleToolbar、SlashCommandPanel、BlockHandle、ThemeProvider |

## 🚀 快速开始

### 安装

```bash
# 克隆仓库
git clone git@github.com:ycbing/eden-editor.git
cd eden-editor

# 安装依赖
pnpm install

# 构建
pnpm build
```

### 开发

```bash
# 启动开发服务器（含热更新）
pnpm dev

# 访问 http://localhost:3000
```

### 使用编辑器

```tsx
import { EdenEditor } from '@eden-ui/react-editor';
import { OpenAIProvider } from '@eden-ui/ai';

const aiProvider = new OpenAIProvider({
  apiKey: process.env.OPENAI_API_KEY!,
  baseURL: 'https://api.openai.com/v1',
  model: 'gpt-4o',
});

function App() {
  return (
    <EdenEditor
      aiProvider={aiProvider}
      theme="dark"
      placeholder="开始写作..."
      onChange={(json) => console.log('内容变更:', json)}
    />
  );
}
```

### AI 命令

```tsx
// 使用内置 AI 命令
import { builtInCommands } from '@eden-ui/ai';

// 自定义 AI Provider
import { type AIProvider } from '@eden-ui/ai';

const myProvider: AIProvider = {
  async streamComplete(prompt, options) {
    // 你的 AI 接口实现
  },
};
```

### 自定义 Block

```tsx
import { blockDefinitions, type BlockDefinition } from '@eden-ui/core';

const myBlock: BlockDefinition = {
  type: 'my-block',
  label: 'My Block',
  description: '自定义块类型',
  icon: 'sparkle',
  keywords: ['custom', 'my'],
  onSelect: (editor) => {
    // 插入逻辑
  },
};

blockDefinitions.register(myBlock);
```

## ⌨️ 斜杠命令

输入 `/` 唤出命令面板：

| 命令 | 说明 |
|------|------|
| `/heading` | 标题（H1/H2/H3） |
| `/list` | 列表（有序/无序） |
| `/quote` | 引用块 |
| `/code` | 行内代码 |
| `/code-block` | 代码块（带语言标签） |
| `/divider` | 分割线 |
| `/callout` | 提示块 |
| `/toggle` | 折叠面板 |
| `/ai-continue` | AI 续写 |
| `/ai-rewrite` | AI 改写 |
| `/ai-polish` | AI 润色 |
| `/ai-translate` | AI 翻译 |
| `/ai-translate-en` | 翻译为英文 |
| `/ai-translate-zh` | 翻译为中文 |
| `/ai-summarize` | AI 总结 |
| `/ai-expand` | AI 扩写 |
| `/ai-tone-formal` | 正式语气 |
| `/ai-tone-casual` | 随意语气 |
| `/ai-tone-academic` | 学术语气 |

## 🔧 技术栈

- **Lexical** — Meta 开源的文本编辑器框架
- **React 19** — 最新 React
- **TypeScript** — 全量类型安全
- **Turborepo** — Monorepo 构建编排
- **pnpm** — 高效包管理
- **tsup** — 库打包
- **Next.js 15** — Playground 演示站

## 📄 License

MIT

---

**Made with ❤️ by [ycbing](https://github.com/ycbing)**
