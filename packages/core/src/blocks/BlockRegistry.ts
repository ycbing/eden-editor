/**
 * Block Registry — central registry for block type definitions
 */

import type { LexicalEditor } from 'lexical';

export interface BlockDefinition {
  /** Unique block type identifier */
  type: string;
  /** Display label */
  label: string;
  /** Short description shown in slash command */
  description: string;
  /** Icon identifier */
  icon: string;
  /** Keywords for slash command search */
  keywords: string[];
  /** Handler called when block is selected from slash command */
  onSelect: (editor: LexicalEditor) => void;
}

class BlockRegistryClass {
  private blocks = new Map<string, BlockDefinition>();

  register(block: BlockDefinition): void {
    this.blocks.set(block.type, block);
  }

  get(type: string): BlockDefinition | undefined {
    return this.blocks.get(type);
  }

  getAll(): BlockDefinition[] {
    return Array.from(this.blocks.values());
  }

  search(query: string): BlockDefinition[] {
    const q = query.toLowerCase();
    return this.getAll().filter(
      (block) =>
        block.label.toLowerCase().includes(q) ||
        block.description.toLowerCase().includes(q) ||
        block.keywords.some((kw) => kw.includes(q)),
    );
  }
}

/**
 * Global block registry singleton
 */
export const blockDefinitions = new BlockRegistryClass();
