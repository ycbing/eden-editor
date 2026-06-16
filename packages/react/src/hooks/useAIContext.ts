/**
 * useAIContext — builds AI context from the Lexical editor
 */

import { useCallback } from 'react';
import type { LexicalEditor } from 'lexical';
import { $getSelection, $isRangeSelection, $getRoot } from 'lexical';
import { buildAIContext, type AIContext, type AIMetadata } from '@eden-ui/ai';

export interface UseAIContextOptions {
  /** The Lexical editor instance */
  editor: LexicalEditor | null;
  /** Document metadata */
  metadata?: AIMetadata;
}

export function useAIContext(options: UseAIContextOptions) {
  const { editor, metadata } = options;

  const getContext = useCallback(
    (userInput?: string): AIContext | null => {
      if (!editor) return null;

      let selectedText: string | undefined;
      let selectionOffset: number | undefined;
      let fullText = '';

      editor.getEditorState().read(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          selectedText = selection.getTextContent();
          selectionOffset = Math.min(
            selection.anchor.offset,
            selection.focus.offset,
          );
        }
        fullText = $getRoot().getTextContent() || '';
      });

      return buildAIContext({
        getSelectedText: () => selectedText,
        getFullText: () => fullText,
        selectionOffset,
        metadata: userInput ? { ...metadata, tags: [...(metadata?.tags || []), userInput] } : metadata,
      });
    },
    [editor, metadata],
  );

  return { getContext };
}
