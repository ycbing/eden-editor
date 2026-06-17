/**
 * Register all built-in block types
 */

import { blockDefinitions } from './BlockRegistry';
import { headingBlock } from '../nodes/HeadingNode';
import { bulletListBlock, orderedListBlock } from '../nodes/ListNode';
import { codeBlock } from '../nodes/CodeNode';
import { quoteBlock } from '../nodes/QuoteNode';
import { horizontalRuleBlock } from '../nodes/HorizontalRuleNode';
import { calloutBlock } from '../nodes/CalloutNode';
import { toggleBlock } from '../nodes/ToggleNode';
import { codeBlockBlock } from '../nodes/CodeBlockNode';
import { paragraphBlock } from './paragraphBlock';

const builtInBlocks = [
  paragraphBlock,
  headingBlock,
  bulletListBlock,
  orderedListBlock,
  codeBlock,
  quoteBlock,
  horizontalRuleBlock,
  calloutBlock,
  toggleBlock,
  codeBlockBlock,
];

// Register all built-in blocks
for (const block of builtInBlocks) {
  blockDefinitions.register(block);
}
