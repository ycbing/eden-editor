/**
 * Callout Node — 类似 Notion 的 callout/highlight block
 *
 * 带图标和背景色的提示块，用于重要信息高亮展示。
 * 继承自 ElementNode，内部包含一个图标 emoji 和文本内容。
 */

import {
  ElementNode,
  type LexicalNode,
  type NodeKey,
  type SerializedElementNode,
  type Spread,
  $getSelection,
  $isRangeSelection,
} from 'lexical';
import { $createParagraphNode } from 'lexical';

/** Callout 序列化数据 */
export type SerializedCalloutNode = Spread<
  {
    emoji: string;
    variant: 'default' | 'warning' | 'danger' | 'success' | 'info';
  },
  SerializedElementNode
>;


export class CalloutNode extends ElementNode {
  /** 图标 emoji */
  __emoji: string;
  /** 颜色变体 */
  __variant: 'default' | 'warning' | 'danger' | 'success' | 'info';

  static getType(): string {
    return 'callout';
  }

  static clone(node: CalloutNode): CalloutNode {
    return new CalloutNode(node.__emoji, node.__variant, node.__key);
  }

  constructor(
    emoji: string = '💡',
    variant: 'default' | 'warning' | 'danger' | 'success' | 'info' = 'default',
    key?: NodeKey,
  ) {
    super(key);
    this.__emoji = emoji;
    this.__variant = variant;
  }

  /** 获取图标 */
  getEmoji(): string {
    return this.__emoji;
  }

  /** 设置图标 */
  setEmoji(emoji: string): void {
    this.getWritable().__emoji = emoji;
  }

  /** 获取变体 */
  getVariant(): 'default' | 'warning' | 'danger' | 'success' | 'info' {
    return this.__variant;
  }

  /** 设置变体 */
  setVariant(
    variant: 'default' | 'warning' | 'danger' | 'success' | 'info',
  ): void {
    this.getWritable().__variant = variant;
  }

  createDOM(config: Record<string, unknown>): HTMLElement {
    const dom = document.createElement('div');
    dom.className = `eden-callout eden-callout-${this.__variant}`;

    // 图标区域
    const iconSpan = document.createElement('span');
    iconSpan.className = 'eden-callout-icon';
    iconSpan.textContent = this.__emoji;
    dom.appendChild(iconSpan);

    // 内容区域容器
    const contentDiv = document.createElement('div');
    contentDiv.className = 'eden-callout-content';
    dom.appendChild(contentDiv);

    return dom;
  }

  updateDOM(
    prevNode: CalloutNode,
    dom: HTMLElement,
    _config: Record<string, unknown>,
  ): boolean {
    if (prevNode.__emoji !== this.__emoji) {
      const iconSpan = dom.querySelector('.eden-callout-icon');
      if (iconSpan) iconSpan.textContent = this.__emoji;
    }
    if (prevNode.__variant !== this.__variant) {
      dom.className = `eden-callout eden-callout-${this.__variant}`;
    }
    return false;
  }

  static importJSON(serializedNode: SerializedCalloutNode): CalloutNode {
    return $createCalloutNode(serializedNode.emoji, serializedNode.variant);
  }

  exportJSON(): SerializedCalloutNode {
    return {
      ...super.exportJSON(),
      type: 'callout',
      emoji: this.__emoji,
      variant: this.__variant,
    };
  }

  // importDOM 暂不实现（callout 不常见于 HTML paste 场景）
}

/** 创建 Callout 节点 */
export function $createCalloutNode(
  emoji: string = '💡',
  variant: 'default' | 'warning' | 'danger' | 'success' | 'info' = 'default',
): CalloutNode {
  const node = new CalloutNode(emoji, variant);
  // 默认包含一个空段落
  const paragraph = $createParagraphNode();
  node.append(paragraph);
  return node;
}

/** 判断是否为 Callout 节点 */
export function $isCalloutNode(node: LexicalNode | null | undefined): node is CalloutNode {
  return node instanceof CalloutNode;
}

/** Block Definition — 用于 slash command 注册 */
import type { BlockDefinition } from '../blocks/BlockRegistry';

export const calloutBlock: BlockDefinition = {
  type: 'callout',
  label: 'Callout',
  description: '插入提示块（带图标和背景色）',
  icon: 'callout',
  keywords: ['callout', 'highlight', 'tip', 'note', 'info', 'emoji'],
  onSelect: (editor) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        const calloutNode = $createCalloutNode('💡', 'info');
        selection.insertNodes([calloutNode]);
      }
    });
  },
};
