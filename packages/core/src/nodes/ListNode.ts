/**
 * List Node — ordered and unordered lists
 */

import {
  ListNode as LexicalListNode,
  ListItemNode as LexicalListItemNode,
  $createListNode as lexicalCreateListNode,
  $createListItemNode as lexicalCreateListItemNode,
  $isListNode as lexicalIsListNode,
  $isListItemNode as lexicalIsListItemNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
} from '@lexical/list';
import type { BlockDefinition } from '../blocks/BlockRegistry';

export const ListNode = LexicalListNode;
export const ListItemNode = LexicalListItemNode;
export const $createListNode = lexicalCreateListNode;
export const $createListItemNode = lexicalCreateListItemNode;
export const $isListNode = lexicalIsListNode;
export const $isListItemNode = lexicalIsListItemNode;
export { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND };

export const bulletListBlock: BlockDefinition = {
  type: 'bulleted-list',
  label: 'Bulleted List',
  description: 'Create a bulleted list',
  icon: 'bulletList',
  keywords: ['bullet', 'ul', 'unordered', 'list'],
  onSelect: (editor) => {
    editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
  },
};

export const orderedListBlock: BlockDefinition = {
  type: 'ordered-list',
  label: 'Numbered List',
  description: 'Create a numbered list',
  icon: 'orderedList',
  keywords: ['number', 'ol', 'ordered', 'list'],
  onSelect: (editor) => {
    editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
  },
};
