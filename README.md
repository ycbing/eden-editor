# 🌿 Eden Editor

**AI-Native Rich Text Editor · Open Source**

The editor that thinks with you.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/built%20with-TypeScript-blue.svg)](https://www.typescriptlang.org/)

---

## ✨ Features

- 📝 **Rich Text Editing** — Headings, lists, code blocks, quotes, dividers, and more
- ⌨️ **Keyboard Shortcuts** — Cmd+B/I/U/S for formatting, / for commands
- 🔲 **Block Editor** — Notion-style block types with slash command palette
- 🎨 **Theme System** — Light & dark themes with CSS Variables (no CSS-in-JS)
- ✨ **AI Integration** — Pluggable AI provider abstraction (OpenAI, Anthropic, Zhipu, Ollama)
- 🤖 **AI Commands** — Continue writing, rewrite, polish, translate, expand, summarize
- 🔌 **Extensible** — Plugin system and custom slash commands
- 📦 **Monorepo** — Modular packages: core, ai, react, ui
- 🚀 **Zero Runtime Deps** — Core and AI packages have zero external runtime dependencies

## 📦 Packages

| Package | Description |
|---------|-------------|
| `@eden-ui/core` | Lexical wrapper, block editor, slash command registry |
| `@eden-ui/ai` | AI provider abstraction, command system, context builder |
| `@eden-ui/react-editor` | React 18/19 hooks and components |
| `@eden-ui/ui` | Bubble toolbar, slash command panel, block handle, theme |

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Start playground (demo)
pnpm --filter @eden-ui/playground dev

# Build all packages
pnpm build

# Run tests
pnpm test
```

Open [http://localhost:3000](http://localhost:3000) to see the playground.

## 🔧 Usage

### React Component

```tsx
import { EdenEditor } from '@eden-ui/react-editor';
import { BubbleToolbar } from '@eden-ui/ui';
import '@eden-ui/core/styles';
import '@eden-ui/ui/styles';

function App() {
  return (
    <EdenEditor theme="light" placeholder="Start writing...">
      {/* Add plugins here */}
    </EdenEditor>
  );
}
```

### AI Integration

```tsx
import { OpenAIProvider, AICommandRegistry } from '@eden-ui/ai';

const provider = new OpenAIProvider({
  apiKey: 'sk-...',
  model: 'gpt-4o-mini',
});

// Use built-in commands
const continueCmd = AICommandRegistry.get('continue');
const stream = continueCmd.execute({
  provider,
  fullText: 'Once upon a time...',
  context: { selectedText: undefined, documentOutline: '' },
});

for await (const chunk of stream) {
  process.stdout.write(chunk);
}
```

### Custom AI Command

```tsx
import { AICommandRegistry } from '@eden-ui/ai';

AICommandRegistry.register({
  key: 'explain',
  label: 'Explain',
  description: 'Explain the selected text in simple terms',
  icon: '💡',
  category: 'custom',
  requiresSelection: true,
  promptTemplate: 'Explain the following in simple terms:\n\n{{selectedText}}',
  systemPrompt: 'You are a helpful teacher. Explain concepts clearly.',
  execute: async function* (ctx) {
    const prompt = `Explain in simple terms: ${ctx.selectedText}`;
    yield* ctx.provider.streamComplete(prompt);
  },
});
```

## 🏗️ Architecture

```
eden-editor/
├── packages/
│   ├── core/          # Lexical wrapper + block editor
│   ├── ai/            # AI provider abstraction + commands
│   ├── react/         # React hooks + components
│   └── ui/            # UI components + theme
├── apps/
│   └── playground/    # Next.js demo site
├── turbo.json         # Turborepo config
└── pnpm-workspace.yaml
```

## 🤝 Contributing

Contributions are welcome! Please read the [SPEC.md](SPEC.md) for the full design document.

## 📄 License

[MIT](LICENSE) © Yan Caibing

---

> **Eden Editor** — The editor that thinks with you. 🌿
