/**
 * EdenEditor — main React component for Eden Editor
 *
 * This is the all-in-one component that sets up Lexical + plugins + theme.
 * For headless usage, use the useEdenEditor hook directly.
 */

'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { CodeNode } from '@lexical/code';
import { HorizontalRuleNode } from '@lexical/react/LexicalHorizontalRuleNode';
import type { LexicalEditor } from 'lexical';
import type { EditorTheme } from '@eden-ui/core';
import './EdenEditor.css';

export interface EdenEditorProps {
  /** Whether the editor is read-only */
  readOnly?: boolean;
  /** Theme (default: 'light') */
  theme?: EditorTheme;
  /** Callback when content changes */
  onChange?: (jsonState: string, editor: LexicalEditor) => void;
  /** Placeholder text */
  placeholder?: string;
  /** CSS class name for the root container */
  className?: string;
  /** Custom namespace */
  namespace?: string;
  /** Error handler */
  onError?: (error: Error) => void;
  /** Children — additional plugins or toolbar components */
  children?: React.ReactNode;
}

export function EdenEditor({
  readOnly = false,
  theme: themeProp = 'light',
  onChange,
  placeholder = "Start writing... Type '/' for commands",
  className,
  namespace = 'EdenEditor',
  onError,
  children,
}: EdenEditorProps) {
  const [theme] = useState<EditorTheme>(themeProp);

  const initialConfig = useMemo(() => ({
    namespace,
    nodes: [
      HeadingNode,
      ListNode,
      ListItemNode,
      QuoteNode,
      CodeNode,
      HorizontalRuleNode,
    ],
    onError: onError || ((error: Error) => console.error(error)),
    theme: {},
    editable: !readOnly,
  }), [namespace, onError, readOnly]);

  const handleChange = useCallback(
    (editorState: any, editor: LexicalEditor) => {
      editorState.read(() => {
        const json = JSON.stringify(editor.toJSON());
        onChange?.(json, editor);
      });
    },
    [onChange],
  );

  return (
    <div className={`eden-editor-wrapper eden-theme-${theme} ${className || ''}`} data-theme={theme}>
      <LexicalComposer initialConfig={initialConfig}>
        <RichTextPlugin
          contentEditable={<ContentEditable className="eden-editor-content" />}
          placeholder={
            <div className="eden-editor-placeholder">{placeholder}</div>
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <OnChangePlugin onChange={handleChange} />
        {children}
      </LexicalComposer>
    </div>
  );
}

EdenEditor.displayName = 'EdenEditor';
