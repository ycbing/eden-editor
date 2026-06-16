'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { HeadingNode, QuoteNode, $createHeadingNode, $createQuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode, INSERT_UNORDERED_LIST_COMMAND, INSERT_ORDERED_LIST_COMMAND } from '@lexical/list';
import { CodeNode, $createCodeNode } from '@lexical/code';
import { HorizontalRuleNode } from '@lexical/react/LexicalHorizontalRuleNode';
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

// ============================================
// Theme classes for Lexical
// ============================================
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

// ============================================
// Slash Commands definition
// ============================================
interface SlashCommand {
  icon: string;
  name: string;
  description: string;
  group: 'blocks' | 'ai';
  keywords: string[];
  action: (editor: LexicalEditor) => void;
}

function createSlashCommands(): SlashCommand[] {
  return [
    {
      icon: '📝',
      name: 'Paragraph',
      description: 'Plain text',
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
      icon: '🅰️',
      name: 'Heading 1',
      description: 'Large section heading',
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
                const heading = $createHeadingNode('h1');
                parent.replace(heading);
              }
            }
          }
        });
      },
    },
    {
      icon: '🅱️',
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
                const heading = $createHeadingNode('h2');
                parent.replace(heading);
              }
            }
          }
        });
      },
    },
    {
      icon: '🅲',
      name: 'Heading 3',
      description: 'Small section heading',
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
                const heading = $createHeadingNode('h3');
                parent.replace(heading);
              }
            }
          }
        });
      },
    },
    {
      icon: '•',
      name: 'Bulleted List',
      description: 'Create a bulleted list',
      group: 'blocks',
      keywords: ['ul', 'bullet', 'unordered', 'list'],
      action: (editor) => {
        editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
      },
    },
    {
      icon: '1.',
      name: 'Numbered List',
      description: 'Create a numbered list',
      group: 'blocks',
      keywords: ['ol', 'number', 'ordered', 'list'],
      action: (editor) => {
        editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
      },
    },
    {
      icon: '⌨️',
      name: 'Code Block',
      description: 'Code snippet',
      group: 'blocks',
      keywords: ['code', 'pre', 'snippet', 'monospace'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const codeNode = $createCodeNode();
            selection.insertNodes([codeNode]);
          }
        });
      },
    },
    {
      icon: '❝',
      name: 'Quote',
      description: 'Blockquote',
      group: 'blocks',
      keywords: ['quote', 'blockquote', 'cite'],
      action: (editor) => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const quoteNode = $createQuoteNode();
            selection.insertNodes([quoteNode]);
          }
        });
      },
    },
    {
      icon: '—',
      name: 'Divider',
      description: 'Horizontal line',
      group: 'blocks',
      keywords: ['hr', 'divider', 'line', 'horizontal', 'separator'],
      action: () => {
        // HorizontalRuleNode is handled via Lexical node system
      },
    },
    {
      icon: '✨',
      name: 'AI Continue',
      description: 'Continue writing',
      group: 'ai',
      keywords: ['continue', 'ai', 'write', 'more'],
      action: () => {},
    },
    {
      icon: '✨',
      name: 'AI Rewrite',
      description: 'Rewrite selected text',
      group: 'ai',
      keywords: ['rewrite', 'ai', 'rephrase'],
      action: () => {},
    },
    {
      icon: '✨',
      name: 'AI Polish',
      description: 'Fix grammar & improve',
      group: 'ai',
      keywords: ['polish', 'ai', 'grammar', 'fix', 'improve'],
      action: () => {},
    },
    {
      icon: '✨',
      name: 'AI Translate',
      description: 'Translate text',
      group: 'ai',
      keywords: ['translate', 'ai', 'language'],
      action: () => {},
    },
  ];
}

// ============================================
// SVG Icons
// ============================================
const BoldIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
    <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
  </svg>
);

const ItalicIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="4" x2="10" y2="4" />
    <line x1="14" y1="20" x2="5" y2="20" />
    <line x1="15" y1="4" x2="9" y2="20" />
  </svg>
);

const UnderlineIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3" />
    <line x1="4" y1="21" x2="20" y2="21" />
  </svg>
);

const StrikethroughIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4H9a3 3 0 0 0-2.83 4" />
    <path d="M14 12a4 4 0 0 1 0 8H6" />
    <line x1="4" y1="12" x2="20" y2="12" />
  </svg>
);

const CodeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

const LinkIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

// ============================================
// Internal Plugins (useLexicalComposerContext)
// ============================================

function SelectionChangePlugin({ onSelectionChange }: { onSelectionChange: (editor: LexicalEditor) => void }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        onSelectionChange(editor);
        return false;
      },
      COMMAND_PRIORITY_LOW
    );
  }, [editor, onSelectionChange]);

  return null;
}

function EditorRefPlugin({ onEditor }: { onEditor: (editor: LexicalEditor) => void }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    onEditor(editor);
  }, [editor, onEditor]);

  return null;
}

function SlashKeyPlugin({ onOpen }: { onOpen: (position: { top: number; left: number }) => void }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/') {
        // Small delay to let "/" be inserted, then get caret position
        setTimeout(() => {
          const domSelection = window.getSelection();
          if (domSelection && domSelection.rangeCount > 0) {
            const range = domSelection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            onOpen({
              top: rect.bottom + 8,
              left: rect.left,
            });
          }
        }, 10);
      }
    };

    // Listen on the editor's root element
    const rootElement = editor.getRootElement();
    if (rootElement) {
      rootElement.addEventListener('keydown', handleKeyDown);
      return () => rootElement.removeEventListener('keydown', handleKeyDown);
    }
  }, [editor, onOpen]);

  return null;
}

// ============================================
// Floating Toolbar Component
// ============================================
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
      COMMAND_PRIORITY_LOW
    );
  }, [editor]);

  // Close AI menu on click outside
  useEffect(() => {
    if (!showAIMenu) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.eden-ai-menu') && !target.closest('.eden-toolbar-ai-btn')) {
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
    [editor]
  );

  const aiCommands = [
    { cmd: 'rewrite', label: '✏️ Rewrite' },
    { cmd: 'polish', label: '✨ Polish' },
    { cmd: 'translate', label: '🌐 Translate' },
    { cmd: 'expand', label: '📈 Expand' },
    { cmd: 'summarize', label: '📉 Summarize' },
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
        <button
          className="eden-toolbar-btn"
          title="Link"
        >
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

// ============================================
// Slash Command Menu Component
// ============================================
function SlashMenu({
  editor,
  position,
  onClose,
}: {
  editor: LexicalEditor;
  position: { top: number; left: number };
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const commands = useMemo(() => createSlashCommands(), []);

  const filtered = useMemo(() => {
    if (!query) return commands;
    const q = query.toLowerCase();
    return commands.filter(
      (cmd) =>
        cmd.name.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.keywords.some((kw) => kw.includes(q))
    );
  }, [commands, query]);

  // Reset selection when filter changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Keyboard navigation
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
    [filtered, selectedIndex, editor, onClose]
  );

  // Scroll selected item into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const item = list.querySelector('.eden-slash-item.selected');
    if (item) {
      item.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  // Click outside to close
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
                  <span className="eden-slash-item-icon">{cmd.icon}</span>
                  <div className="eden-slash-item-text">
                    <div className="eden-slash-item-name">{cmd.name}</div>
                    <div className="eden-slash-item-desc">{cmd.description}</div>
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
                  <span className="eden-slash-item-icon">{cmd.icon}</span>
                  <div className="eden-slash-item-text">
                    <div className="eden-slash-item-name">{cmd.name}</div>
                    <div className="eden-slash-item-desc">{cmd.description}</div>
                  </div>
                </button>
              );
            })}
          </>
        )}
        {filtered.length === 0 && (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--eden-text-tertiary)', fontSize: 13 }}>
            No commands found
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// AI Overlay Component
// ============================================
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

  // Simulate streaming AI output
  const startStream = useCallback(() => {
    // Clear any existing stream
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setOutput('');
    setIsStreaming(true);

    const demoTexts: Record<string, string> = {
      rewrite: `Here is the rewritten version of your text:\n\nThe content has been rephrased for better clarity and flow. In production, this would send your text to an AI API and stream back a professionally rewritten version.`,
      polish: `Polished version:\n\nThe text has been refined for clarity, grammar, and style. In production, this would connect to your configured AI provider to actually improve the writing with proper corrections and enhancements.`,
      translate: `Translated (demo):\n\n[Translation would appear here in the target language]\n\nConfigure your AI API key to enable real translation capabilities across multiple languages.`,
      expand: `Expanded version:\n\n${selectedText}\n\n[Additional context, examples, and supporting details have been generated by the AI to expand on the original text while maintaining its core meaning.]`,
      summarize: `Summary:\n\n[A concise summary of the selected text has been generated, capturing the key points in a brief, digestible format.]`,
    };

    const fullText = demoTexts[command] || 'Processing...';
    let i = 0;

    intervalRef.current = setInterval(() => {
      if (i < fullText.length) {
        setOutput((prev) => prev + fullText[i]);
        i++;
        if (outputRef.current) {
          outputRef.current.scrollTop = outputRef.current.scrollHeight;
        }
      } else {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsStreaming(false);
      }
    }, 15);
  }, [command, selectedText]);

  useEffect(() => {
    if (visible && command) {
      startStream();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [visible, command, startStream]);

  const commandLabels: Record<string, string> = {
    rewrite: 'Rewriting text',
    polish: 'Polishing text',
    translate: 'Translating text',
    expand: 'Expanding text',
    summarize: 'Summarizing text',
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
        <div className="eden-ai-prompt-label">{commandLabels[command] || 'Processing'}</div>
        <div className="eden-ai-prompt-box">{selectedText || '(no text selected)'}</div>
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

// ============================================
// Status Bar Component
// ============================================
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
      <span>{stats.words} words</span>
      <span className="sep">·</span>
      <span>{stats.chars} characters</span>
      <span className="sep">·</span>
      <span>{stats.paragraphs} paragraphs</span>
    </div>
  );
}

// ============================================
// Main Page Component
// ============================================
export default function PlaygroundPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [apiKey, setApiKey] = useState('');
  const [showApiInput, setShowApiInput] = useState(false);
  const [editorInstance, setEditorInstance] = useState<LexicalEditor | null>(null);
  const [editorState, setEditorState] = useState<EditorState | null>(null);

  // Format state
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [isCode, setIsCode] = useState(false);

  // Slash menu state
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashMenuPos, setSlashMenuPos] = useState({ top: 0, left: 0 });

  // AI overlay state
  const [aiOverlayVisible, setAiOverlayVisible] = useState(false);
  const [aiCommand, setAiCommand] = useState('');
  const [selectedText, setSelectedText] = useState('');

  // Load saved theme and API key
  useEffect(() => {
    const savedTheme = localStorage.getItem('eden-theme') as 'light' | 'dark' | null;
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

  // Track format state on selection change
  const handleSelectionChange = useCallback((editor: LexicalEditor) => {
    editor.getEditorState().read(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        setIsBold(selection.hasFormat('bold'));
        setIsItalic(selection.hasFormat('italic'));
        setIsUnderline(selection.hasFormat('underline'));
        setIsStrikethrough(selection.hasFormat('strikethrough'));
        setIsCode(selection.hasFormat('code'));

        const text = selection.getTextContent();
        setSelectedText(text);
      }
    });
  }, []);

  // Handle AI command from toolbar
  const handleAICommand = useCallback((cmd: string) => {
    setAiCommand(cmd);
    setAiOverlayVisible(true);
  }, []);

  // Accept AI output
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
    [editorInstance]
  );

  // Editor config
  const initialConfig = useMemo(
    () => ({
      namespace: 'EdenPlayground',
      theme: LEXICAL_THEME,
      nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode, CodeNode, HorizontalRuleNode],
      onError: (error: Error) => console.error('Lexical error:', error),
      editorState: (editor: LexicalEditor) => {
        const root = $getRoot();
        const p1 = $createParagraphNode();
        const t1 = $createTextNode('Welcome to Eden Editor');
        t1.toggleFormat('bold');
        p1.append(t1);
        root.append(p1);

        const p2 = $createParagraphNode();
        p2.append($createTextNode(''));
        root.append(p2);

        const p3 = $createParagraphNode();
        p3.append($createTextNode('An AI-native rich text editor built on Lexical. Start typing to explore...'));
        root.append(p3);

        const p4 = $createParagraphNode();
        p4.append($createTextNode(''));
        root.append(p4);

        const p5 = $createParagraphNode();
        const t5 = $createTextNode('Try these features:');
        t5.toggleFormat('bold');
        p5.append(t5);
        root.append(p5);

        const p6 = $createParagraphNode();
        p6.append($createTextNode('Select text to see the floating toolbar'));
        root.append(p6);

        const p7 = $createParagraphNode();
        p7.append($createTextNode('Type / to open the command palette'));
        root.append(p7);

        const p8 = $createParagraphNode();
        p8.append($createTextNode('Use ⌘B, ⌘I, ⌘U for quick formatting'));
        root.append(p8);
      },
    }),
    []
  );

  return (
    <div className="eden-app" data-eden-theme={theme}>
      {/* Header */}
      <header className="eden-header">
        <div className="eden-header-left">
          <span className="eden-logo">🌿</span>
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
                  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
                  return `${words} words`;
                })()
              : '0 words'}
          </span>
          <button
            className="eden-header-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            className="eden-header-btn"
            onClick={() => setShowApiInput(true)}
            title="AI Configuration"
          >
            ⚙️
          </button>
        </div>
      </header>

      {/* Editor */}
      <LexicalComposer initialConfig={initialConfig}>
        <div className="eden-editor-wrapper">
          <div className="eden-editor-inner">
            <RichTextPlugin
              contentEditable={<ContentEditable className="eden-editor" />}
              placeholder={<div className="eden-placeholder">Type &apos;/&apos; for commands...</div>}
              ErrorBoundary={LexicalErrorBoundary}
            />
            <HistoryPlugin />
            <OnChangePlugin
              onChange={(state, editor) => {
                setEditorState(state);
                handleSelectionChange(editor);
              }}
            />
            <SelectionChangePlugin onSelectionChange={handleSelectionChange} />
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
            onClose={() => setSlashMenuOpen(false)}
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
        <div className="eden-modal-backdrop" onClick={() => setShowApiInput(false)}>
          <div className="eden-modal" onClick={(e) => e.stopPropagation()}>
            <h3>AI Provider Configuration</h3>
            <p>Enter your OpenAI-compatible API key to enable AI features.</p>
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
              Supports OpenAI, Azure OpenAI, and any OpenAI-compatible API. Key is stored locally in your browser.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}