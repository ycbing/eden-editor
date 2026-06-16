/**
 * Block insert commands — code block, quote, etc.
 */

import { $getSelection } from 'lexical';
import { $createCodeNode } from '../nodes/CodeNode';
import { $createQuoteNode } from '../nodes/QuoteNode';
import { $createHorizontalRuleNode } from '../nodes/HorizontalRuleNode';
import { $createHeadingNode } from '../nodes/HeadingNode';

/**
 * Insert a code block at current selection
 */
export function insertCodeBlock(editor: import('lexical').LexicalEditor): void {
  editor.update(() => {
    const selection = $getSelection();
    if (selection !== null) {
      const codeNode = $createCodeNode();
      selection.insertNodes([codeNode]);
    }
  });
}

/**
 * Insert a quote block at current selection
 */
export function insertQuoteBlock(editor: import('lexical').LexicalEditor): void {
  editor.update(() => {
    const selection = $getSelection();
    if (selection !== null) {
      const quoteNode = $createQuoteNode();
      selection.insertNodes([quoteNode]);
    }
  });
}

/**
 * Insert a horizontal rule at current selection
 */
export function insertHorizontalRule(editor: import('lexical').LexicalEditor): void {
  editor.update(() => {
    const selection = $getSelection();
    if (selection !== null) {
      const hrNode = $createHorizontalRuleNode();
      selection.insertNodes([hrNode]);
    }
  });
}

/**
 * Insert a heading at current selection
 */
export function insertHeading(
  editor: import('lexical').LexicalEditor,
  level: 'h1' | 'h2' | 'h3' = 'h2',
): void {
  editor.update(() => {
    const selection = $getSelection();
    if (selection !== null) {
      const headingNode = $createHeadingNode(level);
      selection.insertNodes([headingNode]);
    }
  });
}
