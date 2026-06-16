/**
 * AI Command System — registry for AI-powered text operations
 */

import type { AIProvider } from '../provider/AIProvider';
import type { AIContext } from '../context/AIContextBuilder';

export interface AICommandContext {
  /** The AI provider to use */
  provider: AIProvider;
  /** The selected text (if any) */
  selectedText?: string;
  /** Full editor content */
  fullText: string;
  /** Auto-built context */
  context: AIContext;
  /** Additional user input (e.g., custom instruction) */
  userInput?: string;
}

export interface AICommand {
  /** Unique command key */
  key: string;
  /** Display label */
  label: string;
  /** Description */
  description: string;
  /** Icon identifier */
  icon: string;
  /** Category */
  category: 'write' | 'rewrite' | 'translate' | 'custom';
  /** Whether this command requires text selection */
  requiresSelection: boolean;
  /** Default prompt template (can use {{selectedText}}, {{context}}, {{userInput}}) */
  promptTemplate: string;
  /** System prompt for the AI */
  systemPrompt: string;
  /**
   * Execute the AI command.
   * Returns an async generator of text chunks (streaming).
   * Override this for custom behavior.
   */
  execute(
    ctx: AICommandContext,
  ): AsyncGenerator<string, void, unknown> | Promise<string>;
}

class AICommandRegistryClass {
  private commands = new Map<string, AICommand>();

  register(command: AICommand): void {
    this.commands.set(command.key, command);
  }

  unregister(key: string): void {
    this.commands.delete(key);
  }

  get(key: string): AICommand | undefined {
    return this.commands.get(key);
  }

  getAll(): AICommand[] {
    return Array.from(this.commands.values());
  }

  getByCategory(category: AICommand['category']): AICommand[] {
    return this.getAll().filter((c) => c.category === category);
  }
}

export const AICommandRegistry = new AICommandRegistryClass();

// Register built-in commands
import { builtInCommands } from './builtInCommands';
for (const cmd of builtInCommands) {
  AICommandRegistry.register(cmd);
}
