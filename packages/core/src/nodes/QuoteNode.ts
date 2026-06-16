/**
 * Quote Node — blockquote support
 */

import {
  QuoteNode as LexicalQuoteNode,
  $createQuoteNode as lexicalCreateQuoteNode,
  $isQuoteNode as lexicalIsQuoteNode,
} from '@lexical/rich-text';
import { $getSelection } from 'lexical';
import type { BlockDefinition } from '../blocks/BlockRegistry';

export const QuoteNode = LexicalQuoteNode;
export const $createQuoteNode = lexicalCreateQuoteNode;
export const $isQuoteNode = lexicalIsQuoteNode;

export const quoteBlock: BlockDefinition = {
  type: 'quote',
  label: 'Quote',
  description: 'Add a blockquote',
  icon: 'quote',
  keywords: ['quote', 'blockquote', 'citation', 'reference'],
  onSelect: (editor) => {
    editor.update(() => {
      const selection = $getSelection();
      if (selection) {
        const quoteNode = lexicalCreateQuoteNode();
        selection.insertNodes([quoteNode]);
      }
    });
  },
};
