/**
 * Code Block Node — 带语言标签的代码块
 *
 * 扩展自 ElementNode，在代码块顶部显示语言标签。
 * 语法高亮仅作 placeholder 展示，实际高亮由外部库实现。
 */

import {
  ElementNode,
  type LexicalNode,
  type NodeKey,
  type SerializedElementNode,
  type Spread,
  $getSelection,
  $isRangeSelection,
  $createTextNode,
} from 'lexical';
import { $createParagraphNode } from 'lexical';
import type { BlockDefinition } from '../blocks/BlockRegistry';

/** 常用编程语言列表 */
export const CODE_LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'java',
  'c',
  'cpp',
  'go',
  'rust',
  'html',
  'css',
  'json',
  'markdown',
  'bash',
  'sql',
  'plaintext',
];

/** CodeBlock 序列化数据 */
export type SerializedCodeBlockNode = Spread<
  {
    language: string;
  },
  SerializedElementNode
>;

export class CodeBlockNode extends ElementNode {
  /** 编程语言 */
  __language: string;

  static getType(): string {
    return 'code-block';
  }

  static clone(node: CodeBlockNode): CodeBlockNode {
    return new CodeBlockNode(node.__language, node.__key);
  }

  constructor(language: string = 'plaintext', key?: NodeKey) {
    super(key);
    this.__language = language;
  }

  /** 获取语言 */
  getLanguage(): string {
    return this.__language;
  }

  /** 设置语言 */
  setLanguage(language: string): void {
    this.getWritable().__language = language;
  }

  createDOM(_config: Record<string, unknown>): HTMLElement {
    const dom = document.createElement('div');
    dom.className = 'eden-code-block';

    // 语言标签
    const label = document.createElement('span');
    label.className = 'eden-code-block-lang';
    label.textContent = this.__language;
    dom.appendChild(label);

    // 代码内容区域
    const content = document.createElement('pre');
    content.className = 'eden-code-block-content';
    const code = document.createElement('code');
    code.className = 'eden-code-block-code';
    content.appendChild(code);
    dom.appendChild(content);

    return dom;
  }

  updateDOM(prevNode: CodeBlockNode, dom: HTMLElement): boolean {
    if (prevNode.__language !== this.__language) {
      const label = dom.querySelector('.eden-code-block-lang');
      if (label) label.textContent = this.__language;
    }
    return false;
  }

  static importJSON(serializedNode: SerializedCodeBlockNode): CodeBlockNode {
    return $createCodeBlockNode(serializedNode.language);
  }

  exportJSON(): SerializedCodeBlockNode {
    return {
      ...super.exportJSON(),
      type: 'code-block',
      language: this.__language,
    };
  }
}

/** 创建 CodeBlock 节点 */
export function $createCodeBlockNode(
  language: string = 'plaintext',
): CodeBlockNode {
  const node = new CodeBlockNode(language);
  // 默认包含一个带占位文本的段落
  const paragraph = $createParagraphNode();
  const placeholder = $createTextNode('// your code here');
  paragraph.append(placeholder);
  node.append(paragraph);
  return node;
}

/** 判断是否为 CodeBlock 节点 */
export function $isCodeBlockNode(
  node: LexicalNode | null | undefined,
): node is CodeBlockNode {
  return node instanceof CodeBlockNode;
}

export const codeBlockBlock: BlockDefinition = {
  type: 'code-block',
  label: 'Code Block (with language)',
  description: '带语言标签的代码块',
  icon: 'code-block',
  keywords: ['code', 'snippet', 'programming', 'syntax', 'language', 'developer'],
  onSelect: (editor) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        const codeBlockNode = $createCodeBlockNode('javascript');
        selection.insertNodes([codeBlockNode]);
      }
    });
  },
};
