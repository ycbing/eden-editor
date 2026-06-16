/**
 * Commands barrel export
 */

export { toggleBold, toggleItalic, toggleUnderline, toggleStrikethrough } from './formatCommands';
export { insertCodeBlock, insertQuoteBlock, insertHorizontalRule, insertHeading } from './blockInsertCommands';

/**
 * Register default keyboard shortcuts and commands
 */
import type { LexicalEditor } from 'lexical';

export function registerDefaultCommands(_editor: LexicalEditor): void {
  // Keyboard shortcuts are handled via Lexical's registerCommand mechanism
  // In the React adapter, these will be wired to actual key events
}
