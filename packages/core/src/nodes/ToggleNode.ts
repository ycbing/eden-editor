/**
 * Toggle Node — 可折叠的 toggle/accordion block
 *
 * 类似 Notion 的 toggle block，点击标题区域可展开/折叠内容。
 * 继承自 ElementNode，包含标题行和可折叠的内容区域。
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
import type { BlockDefinition } from '../blocks/BlockRegistry';

/** Toggle 序列化数据 */
export type SerializedToggleNode = Spread<
  {
    isOpen: boolean;
  },
  SerializedElementNode
>;

export class ToggleNode extends ElementNode {
  /** 是否展开 */
  __isOpen: boolean;

  static getType(): string {
    return 'toggle';
  }

  static clone(node: ToggleNode): ToggleNode {
    return new ToggleNode(node.__isOpen, node.__key);
  }

  constructor(isOpen: boolean = true, key?: NodeKey) {
    super(key);
    this.__isOpen = isOpen;
  }

  /** 是否展开 */
  getIsOpen(): boolean {
    return this.__isOpen;
  }

  /** 切换展开/折叠状态 */
  toggle(): void {
    const writable = this.getWritable();
    writable.__isOpen = !this.__isOpen;
  }

  createDOM(_config: Record<string, unknown>): HTMLElement {
    const dom = document.createElement('div');
    dom.className = `eden-toggle ${this.__isOpen ? 'eden-toggle-open' : 'eden-toggle-closed'}`;

    // 折叠箭头
    const arrow = document.createElement('span');
    arrow.className = 'eden-toggle-arrow';
    arrow.textContent = this.__isOpen ? '▼' : '▶';
    dom.appendChild(arrow);

    // 内容容器
    const contentDiv = document.createElement('div');
    contentDiv.className = 'eden-toggle-content';
    if (!this.__isOpen) {
      contentDiv.style.display = 'none';
    }
    dom.appendChild(contentDiv);

    return dom;
  }

  updateDOM(prevNode: ToggleNode, dom: HTMLElement): boolean {
    if (prevNode.__isOpen !== this.__isOpen) {
      dom.className = `eden-toggle ${this.__isOpen ? 'eden-toggle-open' : 'eden-toggle-closed'}`;
      const arrow = dom.querySelector('.eden-toggle-arrow');
      if (arrow) arrow.textContent = this.__isOpen ? '▼' : '▶';
      const content = dom.querySelector('.eden-toggle-content') as HTMLElement | null;
      if (content) {
        content.style.display = this.__isOpen ? '' : 'none';
      }
    }
    return false;
  }

  static importJSON(serializedNode: SerializedToggleNode): ToggleNode {
    return $createToggleNode(serializedNode.isOpen);
  }

  exportJSON(): SerializedToggleNode {
    return {
      ...super.exportJSON(),
      type: 'toggle',
      isOpen: this.__isOpen,
    };
  }
}

/** 创建 Toggle 节点 */
export function $createToggleNode(isOpen: boolean = true): ToggleNode {
  const node = new ToggleNode(isOpen);
  // 默认包含一个空段落作为标题
  const paragraph = $createParagraphNode();
  node.append(paragraph);
  return node;
}

/** 判断是否为 Toggle 节点 */
export function $isToggleNode(
  node: LexicalNode | null | undefined,
): node is ToggleNode {
  return node instanceof ToggleNode;
}

export const toggleBlock: BlockDefinition = {
  type: 'toggle',
  label: 'Toggle',
  description: '可折叠的内容块',
  icon: 'toggle',
  keywords: ['toggle', 'accordion', 'collapse', 'expand', 'fold'],
  onSelect: (editor) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        const toggleNode = $createToggleNode(true);
        selection.insertNodes([toggleNode]);
      }
    });
  },
};
