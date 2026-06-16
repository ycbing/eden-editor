'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

export default function PlaygroundPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [apiKey, setApiKey] = useState('');
  const [showApiInput, setShowApiInput] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const editorInstanceRef = useRef<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem('eden-api-key');
    if (saved) setApiKey(saved);
  }, []);

  const saveApiKey = useCallback(() => {
    localStorage.setItem('eden-api-key', apiKey);
    setShowApiInput(false);
  }, [apiKey]);

  const toggleTheme = useCallback(() => {
    setTheme(t => t === 'dark' ? 'light' : 'dark');
  }, []);

  useEffect(() => {
    if (!editorRef.current) return;
    let destroyed = false;

    const init = async () => {
      const { createEditor, $getRoot, $createParagraphNode, $createTextNode, FORMAT_TEXT_COMMAND } = await import('lexical');
      const { HeadingNode } = await import('@lexical/rich-text');
      const { ListNode, ListItemNode } = await import('@lexical/list');
      const { CodeNode } = await import('@lexical/code');
      const { HorizontalRuleNode } = await import('@lexical/react/LexicalHorizontalRuleNode');
      const { RichTextPlugin } = await import('@lexical/react/LexicalRichTextPlugin');
      const { ContentEditable } = await import('@lexical/react/LexicalContentEditable');
      const { HistoryPlugin } = await import('@lexical/react/LexicalHistoryPlugin');
      const { LexicalComposer } = await import('@lexical/react/LexicalComposer');

      if (destroyed) return;

      const editor = createEditor({
        namespace: 'EdenPlayground',
        theme: {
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
        },
        nodes: [HeadingNode, ListNode, ListItemNode, CodeNode, HorizontalRuleNode],
        onError: (error: Error) => console.error('Lexical error:', error),
      });

      if (editorRef.current) {
        editor.setRootElement(editorRef.current);
        editorInstanceRef.current = editor;

        editor.update(() => {
          const root = $getRoot();
          const p1 = $createParagraphNode();
          const t1 = $createTextNode('Welcome to Eden Editor! 🌿');
          t1.toggleFormat('bold');
          p1.append(t1);
          root.append(p1);

          const p2 = $createParagraphNode();
          p2.append($createTextNode('An AI-native rich text editor built on Lexical. Start typing to explore...'));
          root.append(p2);

          const p3 = $createParagraphNode();
          p3.append($createTextNode('Try selecting some text to see the bubble toolbar, or type / for commands.'));
          root.append(p3);
        });
      }
    };

    init();

    return () => {
      destroyed = true;
      if (editorInstanceRef.current) {
        editorInstanceRef.current.setRootElement(null);
        editorInstanceRef.current = null;
      }
    };
  }, []);

  const handleFormat = useCallback((format: string) => {
    if (!editorInstanceRef.current) return;
    import('lexical').then(({ FORMAT_TEXT_COMMAND }) => {
      editorInstanceRef.current.dispatchCommand(FORMAT_TEXT_COMMAND, format);
    });
  }, []);

  return (
    <div className={`playground-root ${theme === 'dark' ? 'playground-dark' : 'playground-light'}`} data-eden-theme={theme}>
      {/* Header */}
      <header className="playground-header">
        <div className="playground-header-left">
          <span className="playground-logo">🌿</span>
          <h1 className="playground-title">Eden Editor</h1>
          <span className="playground-badge">MVP</span>
        </div>
        <div className="playground-header-right">
          <button type="button" className="playground-btn" onClick={() => setShowApiInput(!showApiInput)}>
            ⚙️ AI Config
          </button>
          <button type="button" className="playground-btn playground-btn-theme" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* API Key Modal */}
      {showApiInput && (
        <div className="playground-modal" onClick={() => setShowApiInput(false)}>
          <div className="playground-modal-content" onClick={e => e.stopPropagation()}>
            <h3>AI Provider Configuration</h3>
            <p>Enter your OpenAI-compatible API key to enable AI features.</p>
            <div className="playground-input-group">
              <input type="password" className="playground-input" placeholder="sk-..." value={apiKey} onChange={e => setApiKey(e.target.value)} />
              <button type="button" className="playground-btn playground-btn-primary" onClick={saveApiKey}>Save</button>
            </div>
            <p className="playground-hint">Supports OpenAI, Azure OpenAI, and any OpenAI-compatible API. Key is stored locally in your browser.</p>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="playground-main">
        {/* Sidebar */}
        <div className="playground-sidebar">
          <div className="playground-sidebar-section">
            <h3>Features</h3>
            <ul className="playground-feature-list">
              <li>📝 Rich text editing</li>
              <li>⌨️ Keyboard shortcuts (Cmd+B/I/U)</li>
              <li>🔲 Block types (headings, lists, code, quotes)</li>
              <li>🎨 Light / Dark themes</li>
              <li>✨ AI integration (coming soon)</li>
              <li>🔌 Slash commands (coming soon)</li>
            </ul>
          </div>
          <div className="playground-sidebar-section">
            <h3>Shortcuts</h3>
            <div className="playground-shortcut"><kbd>⌘ B</kbd> Bold</div>
            <div className="playground-shortcut"><kbd>⌘ I</kbd> Italic</div>
            <div className="playground-shortcut"><kbd>⌘ U</kbd> Underline</div>
            <div className="playground-shortcut"><kbd>/</kbd> Commands</div>
          </div>
        </div>

        {/* Editor */}
        <div className="playground-editor-container">
          <div className="playground-toolbar">
            <button type="button" className="playground-toolbar-btn" onClick={() => handleFormat('bold')} title="Bold"><strong>B</strong></button>
            <button type="button" className="playground-toolbar-btn" onClick={() => handleFormat('italic')} title="Italic"><em>I</em></button>
            <button type="button" className="playground-toolbar-btn" onClick={() => handleFormat('underline')} title="Underline"><u>U</u></button>
            <button type="button" className="playground-toolbar-btn" onClick={() => handleFormat('strikethrough')} title="Strikethrough"><s>S</s></button>
          </div>
          <div ref={editorRef} className="playground-editor" contentEditable suppressContentEditableWarning />
        </div>

        {/* AI Panel */}
        <div className="playground-ai-panel">
          <div className="playground-ai-header">
            <span>✨</span>
            <span>AI Assistant</span>
          </div>
          <div className="playground-ai-body">
            {!apiKey ? (
              <div className="playground-ai-empty">
                <p>Configure your API key to enable AI features.</p>
                <button type="button" className="playground-btn playground-btn-primary" onClick={() => setShowApiInput(true)}>Configure</button>
              </div>
            ) : (
              <div className="playground-ai-commands">
                <p className="playground-ai-hint">Select text in the editor, then choose an AI command:</p>
                {['Continue Writing', 'Rewrite', 'Polish', 'Translate', 'Expand', 'Summarize'].map(cmd => (
                  <button key={cmd} type="button" className="playground-ai-cmd">
                    {cmd === 'Continue Writing' && '▶️'}
                    {cmd === 'Rewrite' && '✏️'}
                    {cmd === 'Polish' && '✨'}
                    {cmd === 'Translate' && '🌐'}
                    {cmd === 'Expand' && '📈'}
                    {cmd === 'Summarize' && '📉'}
                    <span>{cmd}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="playground-footer">
        <span>Eden Editor — AI-Native Rich Text Editor</span>
        <span>•</span>
        <a href="https://github.com/ycbing/eden-editor" target="_blank" rel="noopener">GitHub</a>
        <span>•</span>
        <span>MIT License</span>
      </footer>
    </div>
  );
}
