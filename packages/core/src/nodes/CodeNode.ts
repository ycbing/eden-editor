/**
 * Code Block Node
 */

import {
  CodeNode as LexicalCodeNode,
  $createCodeNode as lexicalCreateCodeNode,
  $isCodeNode as lexicalIsCodeNode,
} from '@lexical/code';
import { $getSelection } from 'lexical';
import type { BlockDefinition } from '../blocks/BlockRegistry';

export const CodeNode = LexicalCodeNode;
export const $createCodeNode = lexicalCreateCodeNode;
export const $isCodeNode = lexicalIsCodeNode;

export const codeBlock: BlockDefinition = {
  type: 'code',
  label: 'Code Block',
  description: 'Insert a code snippet',
  icon: 'code',
  keywords: ['code', 'snippet', 'programming', 'developer'],
  onSelect: (editor) => {
    editor.update(() => {
      const selection = $getSelection();
      if (selection) {
        const codeNode = lexicalCreateCodeNode();
        selection.insertNodes([codeNode]);
      }
    });
  },
};
