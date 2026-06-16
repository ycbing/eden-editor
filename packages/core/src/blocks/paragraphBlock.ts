/**
 * Paragraph block — default text block
 */

import type { BlockDefinition } from './BlockRegistry';
import type { LexicalEditor } from 'lexical';

export const paragraphBlock: BlockDefinition = {
  type: 'paragraph',
  label: 'Paragraph',
  description: 'Plain text paragraph',
  icon: 'paragraph',
  keywords: ['text', 'paragraph', 'plain', 'body'],
  onSelect: (_editor: LexicalEditor) => {
    // Paragraph is the default — just clear formatting
  },
};
