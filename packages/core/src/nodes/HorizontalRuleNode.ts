/**
 * Horizontal Rule Node — divider/separator
 */

import { HorizontalRuleNode as LexicalHRNode } from '@lexical/react/LexicalHorizontalRuleNode';
import { $getSelection } from 'lexical';
import type { BlockDefinition } from '../blocks/BlockRegistry';

export const HorizontalRuleNode = LexicalHRNode;

export const $createHorizontalRuleNode = () => {
  return new LexicalHRNode();
};

export const $isHorizontalRuleNode = (node: any): node is typeof LexicalHRNode => {
  return node instanceof LexicalHRNode;
};

export const horizontalRuleBlock: BlockDefinition = {
  type: 'horizontal-rule',
  label: 'Divider',
  description: 'Insert a horizontal divider',
  icon: 'horizontalRule',
  keywords: ['divider', 'separator', 'hr', 'line', 'horizontal'],
  onSelect: (editor) => {
    editor.update(() => {
      const selection = $getSelection();
      if (selection) {
        const hrNode = new LexicalHRNode();
        selection.insertNodes([hrNode]);
      }
    });
  },
};
