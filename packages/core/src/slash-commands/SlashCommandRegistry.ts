/**
 * Slash Command Registry
 */

import type { LexicalEditor } from 'lexical';

export interface SlashCommand {
  /** Unique command key (e.g., 'heading', 'code', 'ai-rewrite') */
  key: string;
  /** Display label */
  label: string;
  /** Short description */
  description: string;
  /** Icon identifier */
  icon: string;
  /** Keywords for search filtering */
  keywords: string[];
  /** Category for grouping */
  category: 'block' | 'ai' | 'format' | 'custom';
  /** Handler when the command is triggered */
  execute: (editor: LexicalEditor) => void;
}

class SlashCommandRegistryClass {
  private commands = new Map<string, SlashCommand>();

  register(command: SlashCommand): void {
    this.commands.set(command.key, command);
  }

  unregister(key: string): void {
    this.commands.delete(key);
  }

  get(key: string): SlashCommand | undefined {
    return this.commands.get(key);
  }

  getAll(): SlashCommand[] {
    return Array.from(this.commands.values());
  }

  getByCategory(category: SlashCommand['category']): SlashCommand[] {
    return this.getAll().filter((c) => c.category === category);
  }

  search(query: string): SlashCommand[] {
    const q = query.toLowerCase();
    return this.getAll().filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.keywords.some((kw) => kw.includes(q)),
    );
  }
}

export const SlashCommandRegistry = new SlashCommandRegistryClass();
