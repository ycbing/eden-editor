/**
 * Register built-in slash commands
 */

import { SlashCommandRegistry } from './SlashCommandRegistry';
import { blockDefinitions } from '../blocks/BlockRegistry';

// Convert block definitions to slash commands
const blockCommands = blockDefinitions.getAll().map((block) => ({
  key: block.type,
  label: block.label,
  description: block.description,
  icon: block.icon,
  keywords: block.keywords,
  category: 'block' as const,
  execute: block.onSelect,
}));

// Register all block-based slash commands
for (const cmd of blockCommands) {
  SlashCommandRegistry.register(cmd);
}

// Additional slash commands that aren't blocks
SlashCommandRegistry.register({
  key: 'ai-continue',
  label: 'AI Continue',
  description: 'Let AI continue writing from cursor',
  icon: 'sparkle',
  keywords: ['ai', 'continue', 'write', 'generate'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'continue' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-rewrite',
  label: 'AI Rewrite',
  description: 'Rewrite selected text with AI',
  icon: 'sparkle',
  keywords: ['ai', 'rewrite', 'rephrase', 'improve'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'rewrite' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-polish',
  label: 'AI Polish',
  description: 'Polish and refine selected text',
  icon: 'sparkle',
  keywords: ['ai', 'polish', 'refine', 'grammar'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'polish' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-translate',
  label: 'AI Translate',
  description: 'Translate selected text',
  icon: 'sparkle',
  keywords: ['ai', 'translate', 'language'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'translate' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-translate-en',
  label: 'AI Translate to English',
  description: 'Translate selected text to English',
  icon: 'sparkle',
  keywords: ['ai', 'translate', 'english', 'en'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'translate-en' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-translate-zh',
  label: 'AI Translate to Chinese',
  description: 'Translate selected text to Chinese',
  icon: 'sparkle',
  keywords: ['ai', 'translate', 'chinese', 'zh', '中文'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'translate-zh' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-summarize',
  label: 'AI Summarize',
  description: 'Summarize selected text concisely',
  icon: 'sparkle',
  keywords: ['ai', 'summarize', 'summary', 'abstract', 'condense'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'summarize' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-expand',
  label: 'AI Expand',
  description: 'Expand on the selected text',
  icon: 'sparkle',
  keywords: ['ai', 'expand', 'elaborate', 'extend', 'detail'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'expand' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-tone-formal',
  label: 'AI Formal Tone',
  description: 'Rewrite in formal, professional tone',
  icon: 'sparkle',
  keywords: ['ai', 'tone', 'formal', 'professional', 'business'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'tone-formal' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-tone-casual',
  label: 'AI Casual Tone',
  description: 'Rewrite in casual, friendly tone',
  icon: 'sparkle',
  keywords: ['ai', 'tone', 'casual', 'friendly', 'informal'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'tone-casual' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'ai-tone-academic',
  label: 'AI Academic Tone',
  description: 'Rewrite in academic, scholarly tone',
  icon: 'sparkle',
  keywords: ['ai', 'tone', 'academic', 'scholarly', 'research'],
  category: 'ai',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'tone-academic' },
    });
    window.dispatchEvent(event);
  },
});

// 新 Block 类型 slash 命令
SlashCommandRegistry.register({
  key: 'callout',
  label: 'Callout',
  description: '插入提示块（带图标和背景色）',
  icon: 'callout',
  keywords: ['callout', 'highlight', 'tip', 'note', 'info'],
  category: 'block',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'callout' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'toggle',
  label: 'Toggle',
  description: '可折叠的内容块',
  icon: 'toggle',
  keywords: ['toggle', 'accordion', 'collapse', 'fold'],
  category: 'block',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'toggle' },
    });
    window.dispatchEvent(event);
  },
});

SlashCommandRegistry.register({
  key: 'code-block',
  label: 'Code Block',
  description: '带语言标签的代码块',
  icon: 'code-block',
  keywords: ['code', 'language', 'syntax', 'snippet'],
  category: 'block',
  execute: (_editor) => {
    const event = new CustomEvent('eden:ai-command', {
      detail: { command: 'code-block' },
    });
    window.dispatchEvent(event);
  },
});
