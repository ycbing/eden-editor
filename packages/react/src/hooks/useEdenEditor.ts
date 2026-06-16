/**
 * useEdenEditor — main hook for integrating Eden Editor in React
 *
 * This hook manages editor lifecycle, provides ref-based initialization,
 * and integrates all Eden plugins.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { LexicalEditor } from 'lexical';
import { createEditor } from 'lexical';
import type { EditorTheme } from '@eden-ui/core';
import { useTheme } from './useTheme';

export interface UseEdenEditorOptions {
  /** Whether the editor is read-only */
  readOnly?: boolean;
  /** Initial theme */
  theme?: EditorTheme;
  /** Custom namespace */
  namespace?: string;
  /** Error handler */
  onError?: (error: Error) => void;
}

export interface UseEdenEditorReturn {
  /** The editor instance (available after mount) */
  editor: LexicalEditor | null;
  /** Root element ref to attach to a DOM element */
  rootRef: React.RefCallback<HTMLDivElement>;
  /** Current theme */
  theme: EditorTheme;
  /** Set theme */
  setTheme: (theme: EditorTheme) => void;
  /** Whether the editor is ready */
  isReady: boolean;
}

export function useEdenEditor(options: UseEdenEditorOptions = {}): UseEdenEditorReturn {
  const {
    readOnly = false,
    onError,
    namespace = 'EdenEditor',
  } = options;

  const { theme, setTheme: rawSetTheme } = useTheme(options.theme || 'light');
  const [isReady, setIsReady] = useState(false);
  const editorRef = useRef<LexicalEditor | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const setTheme = useCallback(
    (newTheme: EditorTheme) => {
      rawSetTheme(newTheme);
      if (rootRef.current) {
        rootRef.current.setAttribute('data-theme', newTheme);
        rootRef.current.className = `eden-editor-root eden-theme-${newTheme}`;
      }
    },
    [rawSetTheme],
  );

  useEffect(() => {
    if (!rootRef.current) return;

    const editor = createEditor({
      namespace,
      nodes: [],
      onError: onError || ((error: Error) => console.error(error)),
      theme: {},
      editable: !readOnly,
    });

    editorRef.current = editor;
    setIsReady(true);

    if (rootRef.current) {
      rootRef.current.setAttribute('data-theme', theme);
      rootRef.current.className = `eden-editor-root eden-theme-${theme}`;
    }

    return () => {
      editor.setRootElement(null);
      editorRef.current = null;
      setIsReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const callbackRef: React.RefCallback<HTMLDivElement> = useCallback(
    (node) => {
      rootRef.current = node;
      if (node) {
        node.setAttribute('data-theme', theme);
        node.className = `eden-editor-root eden-theme-${theme}`;
      }
    },
    [theme],
  );

  return {
    editor: editorRef.current,
    rootRef: callbackRef,
    theme,
    setTheme,
    isReady,
  };
}
