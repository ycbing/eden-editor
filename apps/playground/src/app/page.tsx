'use client';

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import {
  HeadingNode,
  QuoteNode,
  $createHeadingNode,
  $createQuoteNode,
} from '@lexical/rich-text';
import {
  ListNode,
  ListItemNode,
  $createListNode,
  $createListItemNode,
  INSERT_UNORDERED_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
} from '@lexical/list';
import { CodeNode, $createCodeNode } from '@lexical/code';
import { HorizontalRuleNode, INSERT_HORIZONTAL_RULE_COMMAND } from '@lexical/react/LexicalHorizontalRuleNode';
import {
  CalloutNode as EdenCalloutNode,
  $createCalloutNode,
} from '@eden-ui/core';
import {
  ToggleNode as EdenToggleNode,
  $createToggleNode,
} from '@eden-ui/core';
import {
  CodeBlockNode as EdenCodeBlockNode,
  $createCodeBlockNode,
} from '@eden-ui/core';
import {
  LexicalEditor,
  EditorState,
  FORMAT_TEXT_COMMAND,
  SELECTION_CHANGE_COMMAND,
  COMMAND_PRIORITY_LOW,
  $getSelection,
  $isRangeSelection,
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  TextFormatType,
} from 'lexical';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';

/* ============================================
   Lexical Theme
   ============================================ */
const LEXICAL_THEME = {
  paragraph: 'eden-paragraph',
  heading: { h1: 'eden-h1', h2: 'eden-h2', h3: 'eden-h3' },
  quote: 'eden-quote',
  code: 'eden-code',
  list: { ol: 'eden-ol', ul: 'eden-ul', listitem: 'eden-li' },
  text: {
    bold: 'eden-bold',
    italic: 'eden-italic',
    underline: 'eden-underline',
    strikethrough: 'eden-strikethrough',
    code: 'eden-inline-code',
  },
};

/* ============================================
   Slash Commands
   ============================================ */
interface SlashCommand {
  icon: string;
  name: string;
  description: string;
  group: 'blocks' | 'ai';
  keywords: string[];
  action: (editor: LexicalEditor) => void;
}

function createSlashCommands(
  onAICommand?: (cmd: string) => void,
): SlashCommand[] {
  return [
    {
      icon: 'paragraph',
      name: 'Paragraph',
      description: '纯文本段落',
      group: 'blocks',
      keywords: ['text', 'paragraph', 'p'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            selection.insertNodes([$createParagraphNode()]);
          }
        });
      },
    },
    {
      icon: 'h1',
      name: 'Heading 1',
      description: '大标题',
      group: 'blocks',
      keywords: ['h1', 'heading', 'title', 'large'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const nodes = selection.getNodes();
            if (nodes.length > 0) {
              const parent = nodes[0].getParent();
              if (parent) {
                parent.replace($createHeadingNode('h1'));
              }
            }
          }
        });
      },
    },
    {
      icon: 'h2',
      name: 'Heading 2',
      description: 'Medium section heading',
      group: 'blocks',
      keywords: ['h2', 'heading', 'subtitle', 'medium'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const nodes = selection.getNodes();
            if (nodes.length > 0) {
              const parent = nodes[0].getParent();
              if (parent) {
                parent.replace($createHeadingNode('h2'));
              }
            }
          }
        });
      },
    },
    {
      icon: 'h3',
      name: 'Heading 3',
      description: '小标题',
      group: 'blocks',
      keywords: ['h3', 'heading', 'small'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const nodes = selection.getNodes();
            if (nodes.length > 0) {
              const parent = nodes[0].getParent();
              if (parent) {
                parent.replace($createHeadingNode('h3'));
              }
            }
          }
        });
      },
    },
    {
      icon: 'bullet',
      name: 'Bullet List',
      description: '无序列表',
      group: 'blocks',
      keywords: ['ul', 'bullet', 'unordered', 'list'],
      action: (editor) => {
        editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
      },
    },
    {
      icon: 'numbered',
      name: 'Numbered List',
      description: '有序列表',
      group: 'blocks',
      keywords: ['ol', 'number', 'ordered', 'list'],
      action: (editor) => {
        editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
      },
    },
    {
      icon: 'code',
      name: 'Code Block',
      description: '代码块',
      group: 'blocks',
      keywords: ['code', 'pre', 'snippet', 'monospace'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            selection.insertNodes([$createCodeNode()]);
          }
        });
      },
    },
    {
      icon: 'quote',
      name: 'Quote',
      description: '引用块',
      group: 'blocks',
      keywords: ['quote', 'blockquote', 'cite'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            selection.insertNodes([$createQuoteNode()]);
          }
        });
      },
    },
    {
      icon: 'divider',
      name: 'Divider',
      description: '分割线',
      group: 'blocks',
      keywords: ['hr', 'divider', 'line', 'horizontal', 'separator'],
      action: (editor) => {
        editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined);
      },
    },
    {
      icon: 'callout',
      name: 'Callout',
      description: '提示块（带图标和背景色）',
      group: 'blocks',
      keywords: ['callout', 'highlight', 'tip', 'note', 'info'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const calloutNode = $createCalloutNode('💡', 'info');
            selection.insertNodes([calloutNode]);
          }
        });
      },
    },
    {
      icon: 'toggle',
      name: 'Toggle',
      description: '可折叠内容块',
      group: 'blocks',
      keywords: ['toggle', 'accordion', 'collapse', 'fold', 'expand'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const toggleNode = $createToggleNode(true);
            selection.insertNodes([toggleNode]);
          }
        });
      },
    },
    {
      icon: 'code-block',
      name: 'Code Block (lang)',
      description: '带语言标签的代码块',
      group: 'blocks',
      keywords: ['code', 'language', 'syntax', 'snippet', 'programming'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const codeBlockNode = $createCodeBlockNode('javascript');
            selection.insertNodes([codeBlockNode]);
          }
        });
      },
    },
    {
      icon: 'ai',
      name: 'AI 续写',
      description: 'AI 继续写作',
      group: 'ai',
      keywords: ['continue', 'ai', 'write', 'more'],
      action: () => { onAICommand?.('continue'); },
    },
    {
      icon: 'ai',
      name: 'AI 改写',
      description: 'AI 改写选中内容',
      group: 'ai',
      keywords: ['rewrite', 'ai', 'rephrase'],
      action: () => { onAICommand?.('rewrite'); },
    },
    {
      icon: 'ai',
      name: 'AI 润色',
      description: '修正语法、提升表达',
      group: 'ai',
      keywords: ['polish', 'ai', 'grammar', 'fix', 'improve'],
      action: () => { onAICommand?.('polish'); },
    },
    {
      icon: 'ai',
      name: 'AI 翻译 (English)',
      description: '翻译为英文',
      group: 'ai',
      keywords: ['translate', 'english', 'en'],
      action: () => { onAICommand?.('translate-en'); },
    },
    {
      icon: 'ai',
      name: 'AI 翻译 (中文)',
      description: '翻译为中文',
      group: 'ai',
      keywords: ['translate', 'chinese', 'zh', '中文'],
      action: () => { onAICommand?.('translate-zh'); },
    },
    {
      icon: 'ai',
      name: 'AI 总结',
      description: '生成内容摘要',
      group: 'ai',
      keywords: ['summarize', 'ai', 'summary', 'abstract'],
      action: () => { onAICommand?.('summarize'); },
    },
    {
      icon: 'ai',
      name: 'AI 扩写',
      description: '扩写选中内容',
      group: 'ai',
      keywords: ['expand', 'ai', 'elaborate', 'extend'],
      action: () => { onAICommand?.('expand'); },
    },
    {
      icon: 'ai',
      name: 'AI 正式语气',
      description: '转换为正式商务语气',
      group: 'ai',
      keywords: ['tone', 'formal', 'professional', 'ai'],
      action: () => { onAICommand?.('tone-formal'); },
    },
    {
      icon: 'ai',
      name: 'AI 随意语气',
      description: '转换为轻松友好的语气',
      group: 'ai',
      keywords: ['tone', 'casual', 'friendly', 'ai'],
      action: () => { onAICommand?.('tone-casual'); },
    },
    {
      icon: 'ai',
      name: 'AI 学术语气',
      description: '转换为学术研究语气',
      group: 'ai',
      keywords: ['tone', 'academic', 'scholarly', 'ai'],
      action: () => { onAICommand?.('tone-academic'); },
    },
  ];
}

/* ============================================
   SVG Icons
   ============================================ */
const BoldIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
    <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
  </svg>
);

const ItalicIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="19" y1="4" x2="10" y2="4" />
    <line x1="14" y1="20" x2="5" y2="20" />
    <line x1="15" y1="4" x2="9" y2="20" />
  </svg>
);

const UnderlineIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3" />
    <line x1="4" y1="21" x2="20" y2="21" />
  </svg>
);

const StrikethroughIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 4H9a3 3 0 0 0-2.83 4" />
    <path d="M14 12a4 4 0 0 1 0 8H6" />
    <line x1="4" y1="12" x2="20" y2="12" />
  </svg>
);

const CodeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

const LinkIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const SearchIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

/* Slash Command Icons — SVG per block type */
const SlashCommandIcons: Record<string, () => React.ReactNode> = {
  paragraph: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 4v16"/><path d="M17 4v16"/><path d="M19 4H9.5a4.5 4.5 0 0 0 0 9H13"/>
    </svg>
  ),
  h1: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="m17 12 3-2v8"/>
    </svg>
  ),
  h2: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1"/>
    </svg>
  ),
  h3: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2"/><path d="M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2"/>
    </svg>
  ),
  bullet: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
      <circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>
    </svg>
  ),
  numbered: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/>
      <path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>
    </svg>
  ),
  code: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
    </svg>
  ),
  quote: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21z"/>
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3z"/>
    </svg>
  ),
  divider: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="2" y1="12" x2="22" y2="12"/>
    </svg>
  ),
  ai: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
    </svg>
  ),
  callout: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>
      <path d="M9 18h6"/><path d="M10 22h4"/>
    </svg>
  ),
  toggle: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>
    </svg>
  ),
  'code-block': () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      <path d="M14 4l-2 2"/><path d="M14 20l-2-2"/>
    </svg>
  ),
};

/* ============================================
   Internal Plugins
   ============================================ */
function SelectionChangePlugin({
  onSelectionChange,
}: {
  onSelectionChange: (editor: LexicalEditor) => void;
}) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        onSelectionChange(editor);
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );
  }, [editor, onSelectionChange]);

  return null;
}

function EditorRefPlugin({
  onEditor,
}: {
  onEditor: (editor: LexicalEditor) => void;
}) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    onEditor(editor);
  }, [editor, onEditor]);

  return null;
}

function SlashKeyPlugin({
  onOpen,
}: {
  onOpen: (position: { top: number; left: number }) => void;
}) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/') {
        setTimeout(() => {
          const domSelection = window.getSelection();
          if (domSelection && domSelection.rangeCount > 0) {
            const range = domSelection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            onOpen({ top: rect.bottom + 8, left: rect.left });
          }
        }, 10);
      }
    };

    const rootElement = editor.getRootElement();
    if (rootElement) {
      rootElement.addEventListener('keydown', handleKeyDown);
      return () => rootElement.removeEventListener('keydown', handleKeyDown);
    }
  }, [editor, onOpen]);

  return null;
}

/* ============================================
   Floating Toolbar
   ============================================ */
function FloatingToolbar({
  editor,
  isBold,
  isItalic,
  isUnderline,
  isStrikethrough,
  isCode,
  onAICommand,
}: {
  editor: LexicalEditor;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isStrikethrough: boolean;
  isCode: boolean;
  onAICommand: (cmd: string) => void;
}) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [visible, setVisible] = useState(false);
  const [showAIMenu, setShowAIMenu] = useState(false);

  useEffect(() => {
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        const selection = $getSelection();
        if ($isRangeSelection(selection) && !selection.isCollapsed()) {
          const domSelection = window.getSelection();
          if (domSelection && domSelection.rangeCount > 0) {
            const range = domSelection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            setPosition({
              top: rect.top - 48,
              left: rect.left + rect.width / 2,
            });
            setVisible(true);
          }
        } else {
          setVisible(false);
          setShowAIMenu(false);
        }
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );
  }, [editor]);

  useEffect(() => {
    if (!showAIMenu) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !target.closest('.eden-ai-menu') &&
        !target.closest('.eden-toolbar-ai-btn')
      ) {
        setShowAIMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showAIMenu]);

  const handleFormat = useCallback(
    (format: TextFormatType) => {
      editor.dispatchCommand(FORMAT_TEXT_COMMAND, format);
    },
    [editor],
  );

  const aiCommands = [
    { cmd: 'rewrite', label: '改写' },
    { cmd: 'polish', label: '润色' },
    { cmd: 'translate-en', label: '翻译(英文)' },
    { cmd: 'translate-zh', label: '翻译(中文)' },
    { cmd: 'expand', label: '扩写' },
    { cmd: 'summarize', label: '摘要' },
    { cmd: 'tone-formal', label: '正式语气' },
    { cmd: 'tone-casual', label: '随意语气' },
    { cmd: 'tone-academic', label: '学术语气' },
  ];

  return (
    <>
      <div
        ref={toolbarRef}
        className={`eden-floating-toolbar ${visible ? 'visible' : ''}`}
        style={{
          top: position.top,
          left: position.left,
          transform: `translate(-50%, 0)`,
        }}
        onMouseDown={(e) => e.preventDefault()}
      >
        <button
          className={`eden-toolbar-btn ${isBold ? 'active' : ''}`}
          onClick={() => handleFormat('bold')}
          title="Bold (⌘B)"
        >
          <BoldIcon />
        </button>
        <button
          className={`eden-toolbar-btn ${isItalic ? 'active' : ''}`}
          onClick={() => handleFormat('italic')}
          title="Italic (⌘I)"
        >
          <ItalicIcon />
        </button>
        <button
          className={`eden-toolbar-btn ${isUnderline ? 'active' : ''}`}
          onClick={() => handleFormat('underline')}
          title="Underline (⌘U)"
        >
          <UnderlineIcon />
        </button>
        <button
          className={`eden-toolbar-btn ${isStrikethrough ? 'active' : ''}`}
          onClick={() => handleFormat('strikethrough')}
          title="Strikethrough"
        >
          <StrikethroughIcon />
        </button>
        <button
          className={`eden-toolbar-btn ${isCode ? 'active' : ''}`}
          onClick={() => handleFormat('code')}
          title="Inline Code (⌘E)"
        >
          <CodeIcon />
        </button>
        <button className="eden-toolbar-btn" title="Link">
          <LinkIcon />
        </button>
        <div className="eden-toolbar-divider" />
        <button
          className="eden-toolbar-ai-btn"
          onClick={() => setShowAIMenu(!showAIMenu)}
          title="AI Commands"
        >
          ✨ AI
        </button>
      </div>

      {/* AI Command Menu */}
      <div
        className={`eden-ai-menu ${showAIMenu && visible ? 'visible' : ''}`}
        style={{
          top: position.top + 40,
          left: position.left,
          transform: 'translateX(-50%)',
        }}
      >
        {aiCommands.map((item) => (
          <button
            key={item.cmd}
            className="eden-ai-menu-item"
            onClick={() => {
              onAICommand(item.cmd);
              setShowAIMenu(false);
            }}
          >
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/* ============================================
   Slash Command Menu
   ============================================ */
function SlashMenu({
  editor,
  position,
  onClose,
  onAICommand,
}: {
  editor: LexicalEditor;
  position: { top: number; left: number };
  onClose: () => void;
  onAICommand?: (cmd: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const commands = useMemo(() => createSlashCommands(onAICommand), [onAICommand]);

  const filtered = useMemo(() => {
    if (!query) return commands;
    const q = query.toLowerCase();
    return commands.filter(
      (cmd) =>
        cmd.name.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.keywords.some((kw) => kw.includes(q)),
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((i) => (i + 1) % filtered.length);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
          break;
        case 'Enter':
          e.preventDefault();
          if (filtered[selectedIndex]) {
            filtered[selectedIndex].action(editor);
            onClose();
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    },
    [filtered, selectedIndex, editor, onClose],
  );

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const item = list.querySelector('.eden-slash-item.selected');
    if (item) {
      item.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.eden-slash-menu')) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const blockCommands = filtered.filter((c) => c.group === 'blocks');
  const aiCommands = filtered.filter((c) => c.group === 'ai');
  let globalIndex = 0;

  return (
    <div
      className="eden-slash-menu visible"
      style={{ top: position.top, left: position.left }}
      onKeyDown={handleKeyDown}
    >
      <div className="eden-slash-search">
        <span className="eden-slash-search-icon">
          <SearchIcon />
        </span>
        <input
          ref={inputRef}
          type="text"
          placeholder="Search commands..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="eden-slash-list" ref={listRef}>
        {blockCommands.length > 0 && (
          <>
            <div className="eden-slash-group-label">Blocks</div>
            {blockCommands.map((cmd) => {
              const idx = globalIndex++;
              return (
                <button
                  key={cmd.name}
                  className={`eden-slash-item ${idx === selectedIndex ? 'selected' : ''}`}
                  onClick={() => {
                    cmd.action(editor);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                >
                  <span className="eden-slash-item-icon">{SlashCommandIcons[cmd.icon]?.() || cmd.icon}</span>
                  <div className="eden-slash-item-text">
                    <div className="eden-slash-item-name">{cmd.name}</div>
                    <div className="eden-slash-item-desc">
                      {cmd.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </>
        )}
        {aiCommands.length > 0 && (
          <>
            <div className="eden-slash-group-label">AI</div>
            {aiCommands.map((cmd) => {
              const idx = globalIndex++;
              return (
                <button
                  key={cmd.name}
                  className={`eden-slash-item ${idx === selectedIndex ? 'selected' : ''}`}
                  onClick={() => {
                    cmd.action(editor);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                >
                  <span className="eden-slash-item-icon">{SlashCommandIcons[cmd.icon]?.() || cmd.icon}</span>
                  <div className="eden-slash-item-text">
                    <div className="eden-slash-item-name">{cmd.name}</div>
                    <div className="eden-slash-item-desc">
                      {cmd.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </>
        )}
        {filtered.length === 0 && (
          <div
            style={{
              padding: '16px',
              textAlign: 'center',
              color: 'var(--eden-text-tertiary)',
              fontSize: 13,
            }}
          >
            No commands found
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================
   AI Overlay
   ============================================ */
function AIOverlay({
  visible,
  command,
  selectedText,
  onClose,
  onAccept,
}: {
  visible: boolean;
  command: string;
  selectedText: string;
  onClose: () => void;
  onAccept: (text: string) => void;
}) {
  const [output, setOutput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const startStream = useCallback(async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (abortRef.current) abortRef.current.abort();
    setOutput('');
    setIsStreaming(true);

    const apiKey = localStorage.getItem('eden-api-key');
    if (!apiKey) {
      setOutput('⚠️ Please configure your API key first.\n\nClick the ⚙️ button in the header to set your OpenAI-compatible API key.');
      setIsStreaming(false);
      return;
    }

    const prompts: Record<string, string> = {
      rewrite: `请改写以下文本，保持原意但用不同的表达方式，使文字更加流畅自然：\n\n${selectedText}`,
      polish: `请润色以下文本，修正语法错误并提升表达质量和可读性：\n\n${selectedText}`,
      translate: `请将以下文本翻译成英文，保持原文的语气和风格：\n\n${selectedText}`,
      'translate-en': `请将以下文本翻译成英文，保持原文的语气和风格：\n\n${selectedText}`,
      'translate-zh': `请将以下文本翻译成中文，保持原文的语气和风格：\n\n${selectedText}`,
      expand: `请扩写以下文本，添加更多细节、例子和论据支持：\n\n${selectedText}`,
      summarize: `请总结以下文本的核心要点：\n\n${selectedText}`,
      'tone-formal': `请将以下文本改写为正式、专业的语气，适合商务或正式场合：\n\n${selectedText}`,
      'tone-casual': `请将以下文本改写为轻松、友好的语气，适合博客或社交媒体：\n\n${selectedText}`,
      'tone-academic': `请将以下文本改写为学术、研究语气，使用规范的学术表达：\n\n${selectedText}`,
    };

    const systemPrompt = 'You are a helpful writing assistant. Respond in the same language as the user input unless asked to translate.';
    const userPrompt = prompts[command] || `Please assist with the following text:\n\n${selectedText}`;

    // Detect API provider from key format
    const isZhipu = apiKey.startsWith('eyJ') || apiKey.includes('.');
    const baseUrl = isZhipu ? 'https://open.bigmodel.cn/api/paas/v4' : 'https://api.openai.com/v1';
    const model = isZhipu ? 'glm-4-flash' : 'gpt-4o-mini';

    try {
      abortRef.current = new AbortController();
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          stream: true,
        }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.text().catch(() => '');
        setOutput(`❌ API Error (${res.status}): ${err.slice(0, 200)}`);
        setIsStreaming(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data: ')) continue;
          const data = trimmed.slice(6);
          if (data === '[DONE]') continue;
          try {
            const json = JSON.parse(data);
            const token = json.choices?.[0]?.delta?.content || '';
            if (token) {
              setOutput((prev) => prev + token);
              if (outputRef.current) {
                outputRef.current.scrollTop = outputRef.current.scrollHeight;
              }
            }
          } catch { /* skip malformed chunks */ }
        }
      }
    } catch (e: unknown) {
      if (e instanceof Error && e.name === 'AbortError') return;
      setOutput(`❌ Network error: ${e instanceof Error ? e.message : 'Unknown error'}`);
    } finally {
      setIsStreaming(false);
    }
  }, [command, selectedText]);

  useEffect(() => {
    if (visible && command) {
      startStream();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [visible, command, startStream]);

  const commandLabels: Record<string, string> = {
    rewrite: 'Rewriting text',
    polish: 'Polishing text',
    translate: 'Translating text',
    'translate-en': 'Translating to English',
    'translate-zh': 'Translating to Chinese',
    expand: 'Expanding text',
    summarize: 'Summarizing text',
    'tone-formal': 'Applying formal tone',
    'tone-casual': 'Applying casual tone',
    'tone-academic': 'Applying academic tone',
  };

  return (
    <div className={`eden-ai-overlay ${visible ? 'visible' : ''}`}>
      <div className="eden-ai-overlay-header">
        <div className="eden-ai-overlay-title">
          <span className="ai-dot" />
          <span>AI Assistant</span>
        </div>
        <button className="eden-ai-close-btn" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <div className="eden-ai-overlay-body">
        <div className="eden-ai-prompt-label">
          {commandLabels[command] || 'Processing'}
        </div>
        <div className="eden-ai-prompt-box">
          {selectedText || '(no text selected)'}
        </div>
        <div className="eden-ai-output-label">Output</div>
        <div className="eden-ai-output" ref={outputRef}>
          {output}
          {isStreaming && <span className="cursor-blink" />}
        </div>
        <div className="eden-ai-actions">
          <button
            className="eden-ai-action-btn primary"
            onClick={() => onAccept(output)}
            disabled={isStreaming}
          >
            ✓ Accept
          </button>
          <button
            className="eden-ai-action-btn"
            onClick={() => startStream()}
            disabled={isStreaming}
          >
            ↻ Retry
          </button>
          <button className="eden-ai-action-btn" onClick={onClose}>
            ✕ Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================
   Status Bar
   ============================================ */
function StatusBar({ editorState }: { editorState: EditorState | null }) {
  const [stats, setStats] = useState({ words: 0, chars: 0, paragraphs: 0 });

  useEffect(() => {
    if (!editorState) return;
    editorState.read(() => {
      const root = $getRoot();
      const text = root.getTextContent();
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const chars = text.length;
      const paragraphs = root.getChildrenSize();
      setStats({ words, chars, paragraphs });
    });
  }, [editorState]);

  return (
    <div className="eden-statusbar">
      <div className="eden-statusbar-left">
        <span>{stats.words} words</span>
        <span className="sep">·</span>
        <span>{stats.chars} chars</span>
        <span className="sep">·</span>
        <span>{stats.paragraphs} paragraphs</span>
      </div>
      <div className="eden-statusbar-right">
        <span className="shortcuts-hint">⌘B bold · ⌘I italic · ⌘U underline</span>
        <span className="sep">·</span>
        <span className="version">Eden Editor v0.1.0</span>
      </div>
    </div>
  );
}

/* ============================================
   Main Page
   ============================================ */
export default function PlaygroundPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [apiKey, setApiKey] = useState('');
  const [showApiInput, setShowApiInput] = useState(false);
  const [editorInstance, setEditorInstance] = useState<LexicalEditor | null>(
    null,
  );
  const [editorState, setEditorState] = useState<EditorState | null>(null);

  // Format state
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [isCode, setIsCode] = useState(false);

  // Slash menu
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashMenuPos, setSlashMenuPos] = useState({ top: 0, left: 0 });

  // AI overlay
  const [aiOverlayVisible, setAiOverlayVisible] = useState(false);
  const [aiCommand, setAiCommand] = useState('');
  const [selectedText, setSelectedText] = useState('');

  // Load saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('eden-theme') as
      | 'light'
      | 'dark'
      | null;
    if (savedTheme) setTheme(savedTheme);
    const savedKey = localStorage.getItem('eden-api-key');
    if (savedKey) setApiKey(savedKey);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      localStorage.setItem('eden-theme', next);
      return next;
    });
  }, []);

  const saveApiKey = useCallback(() => {
    localStorage.setItem('eden-api-key', apiKey);
    setShowApiInput(false);
  }, [apiKey]);

  // Track format state
  const handleSelectionChange = useCallback((editor: LexicalEditor) => {
    editor.getEditorState().read(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        setIsBold(selection.hasFormat('bold'));
        setIsItalic(selection.hasFormat('italic'));
        setIsUnderline(selection.hasFormat('underline'));
        setIsStrikethrough(selection.hasFormat('strikethrough'));
        setIsCode(selection.hasFormat('code'));
        setSelectedText(selection.getTextContent());
      }
    });
  }, []);

  const handleAICommand = useCallback((cmd: string) => {
    setAiCommand(cmd);
    setAiOverlayVisible(true);
  }, []);

  const handleAcceptAI = useCallback(
    (text: string) => {
      if (editorInstance && text) {
        editorInstance.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            selection.insertText(text);
          }
        });
      }
      setAiOverlayVisible(false);
    },
    [editorInstance],
  );

  // Editor config
  const initialConfig = useMemo(
    () => ({
      namespace: 'EdenPlayground',
      theme: LEXICAL_THEME,
      nodes: [
        HeadingNode,
        QuoteNode,
        ListNode,
        ListItemNode,
        CodeNode,
        HorizontalRuleNode,
        EdenCalloutNode,
        EdenToggleNode,
        EdenCodeBlockNode,
      ],
      onError: (error: Error) => console.error('Lexical error:', error),
      editorState: (editor: LexicalEditor) => {
        const root = $getRoot();

        // H1 标题
        const h1 = $createHeadingNode('h1');
        h1.append($createTextNode('Welcome to Eden Editor'));
        root.append(h1);

        // 副标题
        const p1 = $createParagraphNode();
        p1.append($createTextNode('An AI-native rich text editor built on Lexical. Start typing to explore the future of writing.'));
        root.append(p1);

        root.append($createParagraphNode());

        // H2 标题
        const h2 = $createHeadingNode('h2');
        h2.append($createTextNode('Quick Start'));
        root.append(h2);

        // 列表
        const ul = $createListNode('bullet');
        const li1 = $createListItemNode();
        li1.append($createTextNode('Select text to see the floating toolbar'));
        const li2 = $createListItemNode();
        li2.append($createTextNode('Type / to open the command palette'));
        const li3 = $createListItemNode();
        li3.append($createTextNode('Use ⌘B, ⌘I, ⌘U for quick formatting'));
        const li4 = $createListItemNode();
        li4.append($createTextNode('Click the ✨ AI button to rewrite, polish, or translate'));
        ul.append(li1, li2, li3, li4);
        root.append(ul);

        root.append($createParagraphNode());

        // H2
        const h2b = $createHeadingNode('h2');
        h2b.append($createTextNode('Features'));
        root.append(h2b);

        // 引用
        const quote = $createQuoteNode();
        quote.append($createTextNode('Eden Editor is designed for developers who want AI-powered editing capabilities without the complexity of traditional editor frameworks.'));
        root.append(quote);

        root.append($createParagraphNode());

        // 代码块
        const code = $createCodeNode();
        code.append($createTextNode('npm install @eden-ui/core @eden-ui/react-editor'));
        root.append(code);

        root.append($createParagraphNode());

        // 段落带格式
        const p2 = $createParagraphNode();
        const t2 = $createTextNode('Built with ');
        p2.append(t2);
        const t2b = $createTextNode('Lexical');
        t2b.toggleFormat('code');
        p2.append(t2b);
        p2.append($createTextNode(', TypeScript, and ❤️'));
        root.append(p2);
      },
    }),
    [],
  );

  return (
    <div className="eden-app" data-eden-theme={theme}>
      {/* Header */}
      <header className="eden-header">
        <div className="eden-header-left">
          <span className="eden-logo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89-.82L8 21l2-3c5-1 6-5 6-5s-2 2-5 2c1-3 3.5-5.5 6-6 2.5-.5 5-1 5-1s-2-2-5-2z"/>
            </svg>
          </span>
          <span className="eden-brand">Eden Editor</span>
        </div>
        <div className="eden-header-right">
          <span className="eden-word-count">
            {editorState
              ? (() => {
                  let text = '';
                  editorState.read(() => {
                    text = $getRoot().getTextContent();
                  });
                  const words = text.trim()
                    ? text.trim().split(/\s+/).length
                    : 0;
                  return `${words} words`;
                })()
              : '0 words'}
          </span>
          <button
            className="eden-header-btn"
            onClick={toggleTheme}
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
          >
            {theme === 'dark' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </button>
          <button
            className="eden-header-btn"
            onClick={() => setShowApiInput(true)}
            title="AI Configuration"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        </div>
      </header>

      {/* Editor */}
      <LexicalComposer initialConfig={initialConfig}>
        <div className="eden-editor-wrapper">
          <div className="eden-editor-inner">
            <RichTextPlugin
              contentEditable={
                <ContentEditable className="eden-editor" />
              }
              placeholder={
                <div className="eden-placeholder">
                  Type &apos;/&apos; for commands...
                </div>
              }
              ErrorBoundary={LexicalErrorBoundary}
            />
            <HistoryPlugin />
            <OnChangePlugin
              onChange={(state) => {
                setEditorState(state);
              }}
            />
            <SelectionChangePlugin
              onSelectionChange={handleSelectionChange}
            />
            <EditorRefPlugin onEditor={setEditorInstance} />
            <SlashKeyPlugin
              onOpen={(pos) => {
                setSlashMenuPos(pos);
                setSlashMenuOpen(true);
              }}
            />
          </div>
        </div>

        {/* Floating Toolbar */}
        {editorInstance && (
          <FloatingToolbar
            editor={editorInstance}
            isBold={isBold}
            isItalic={isItalic}
            isUnderline={isUnderline}
            isStrikethrough={isStrikethrough}
            isCode={isCode}
            onAICommand={handleAICommand}
          />
        )}

        {/* Slash Command Menu */}
        {slashMenuOpen && editorInstance && (
          <SlashMenu
            editor={editorInstance}
            position={slashMenuPos}
            onClose={() => {
              setSlashMenuOpen(false);
              // Delete the '/' character that triggered the menu
              editorInstance.update(() => {
                const selection = $getSelection();
                if ($isRangeSelection(selection)) {
                  const node = selection.anchor.getNode();
                  const text = node.getTextContent();
                  const offset = selection.anchor.offset;
                  if (offset > 0 && text[offset - 1] === '/') {
                    selection.anchor.set(node.getKey(), offset - 1, 'text');
                    selection.focus.set(node.getKey(), offset, 'text');
                    selection.deleteCharacter(true);
                  }
                }
              });
            }}
            onAICommand={(cmd) => {
              setSlashMenuOpen(false);
              handleAICommand(cmd);
            }}
          />
        )}
      </LexicalComposer>

      {/* AI Overlay */}
      <AIOverlay
        visible={aiOverlayVisible}
        command={aiCommand}
        selectedText={selectedText}
        onClose={() => setAiOverlayVisible(false)}
        onAccept={handleAcceptAI}
      />

      {/* Status Bar */}
      <StatusBar editorState={editorState} />

      {/* API Key Modal */}
      {showApiInput && (
        <div
          className="eden-modal-backdrop"
          onClick={() => setShowApiInput(false)}
        >
          <div
            className="eden-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>AI Provider Configuration</h3>
            <p>
              Enter your OpenAI-compatible API key to enable AI features.
            </p>
            <div className="eden-input-group">
              <input
                type="password"
                className="eden-input"
                placeholder="sk-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveApiKey()}
              />
              <button className="eden-modal-btn" onClick={saveApiKey}>
                Save
              </button>
            </div>
            <p className="eden-modal-hint">
              Supports OpenAI, Azure OpenAI, and any OpenAI-compatible API.
              Key is stored locally in your browser.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
