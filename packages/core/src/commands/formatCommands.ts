/**
 * Format commands — bold, italic, underline, strikethrough
 */

import {
  FORMAT_TEXT_COMMAND,
} from 'lexical';

/**
 * Toggle bold formatting (Cmd+B)
 */
export function toggleBold(editor: import('lexical').LexicalEditor): void {
  editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold');
}

/**
 * Toggle italic formatting (Cmd+I)
 */
export function toggleItalic(editor: import('lexical').LexicalEditor): void {
  editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic');
}

/**
 * Toggle underline formatting (Cmd+U)
 */
export function toggleUnderline(editor: import('lexical').LexicalEditor): void {
  editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline');
}

/**
 * Toggle strikethrough formatting (Cmd+S)
 */
export function toggleStrikethrough(editor: import('lexical').LexicalEditor): void {
  editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough');
}
