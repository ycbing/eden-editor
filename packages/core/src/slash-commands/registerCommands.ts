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
