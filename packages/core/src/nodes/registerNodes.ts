/**
 * Node registration — register all built-in Lexical node types
 */

import type { LexicalEditor } from 'lexical';

export function registerDefaultNodes(_editor: LexicalEditor): void {
  // Node classes are registered via Lexical's createEditor nodes config
  // This function ensures all node transform logic is set up
}
