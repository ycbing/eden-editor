/**
 * Heading Node — supports h1, h2, h3
 */

import {
  HeadingNode as LexicalHeadingNode,
  $createHeadingNode as lexicalCreateHeading,
  $isHeadingNode as lexicalIsHeading,
} from '@lexical/rich-text';
import type { HeadingTagType } from '@lexical/rich-text';
import { $getSelection } from 'lexical';
import type { BlockDefinition } from '../blocks/BlockRegistry';

// Re-export
export const HeadingNode = LexicalHeadingNode;
export const $createHeadingNode = (tag: HeadingTagType = 'h2') => {
  return lexicalCreateHeading(tag);
};
export const $isHeadingNode = lexicalIsHeading;

export const headingBlock: BlockDefinition = {
  type: 'heading',
  label: 'Heading',
  description: 'Add a section heading (h1-h3)',
  icon: 'heading',
  keywords: ['title', 'h1', 'h2', 'h3', 'heading'],
  onSelect: (editor) => {
    editor.update(() => {
      const selection = $getSelection();
      if (selection) {
        const node = lexicalCreateHeading('h2');
        selection.insertNodes([node]);
      }
    });
  },
};
