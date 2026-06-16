/**
 * BubbleToolbar — floating toolbar that appears on text selection
 *
 * Shows formatting buttons (bold, italic, underline, strikethrough)
 * near the selected text.
 */

'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import type { LexicalEditor } from 'lexical';
import {
  FORMAT_TEXT_COMMAND,
  SELECTION_CHANGE_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
  $getSelection,
  $isRangeSelection,
} from 'lexical';
import './BubbleToolbar.css';

export interface BubbleToolbarProps {
  editor: LexicalEditor;
  /** Whether the editor is read-only */
  readOnly?: boolean;
}

export function BubbleToolbar({ editor, readOnly = false }: BubbleToolbarProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const toolbarRef = useRef<HTMLDivElement>(null);

  const updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection) && !selection.isCollapsed()) {
      setIsBold(selection.hasFormat('bold'));
      setIsItalic(selection.hasFormat('italic'));
      setIsUnderline(selection.hasFormat('underline'));
      setIsStrikethrough(selection.hasFormat('strikethrough'));
      setIsVisible(true);

      // Get selection position for toolbar placement
      const nativeSelection = window.getSelection();
      if (nativeSelection && nativeSelection.rangeCount > 0) {
        const range = nativeSelection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setPosition({
          top: rect.top - 48 + window.scrollY,
          left: rect.left + rect.width / 2 + window.scrollX,
        });
      }
    } else {
      setIsVisible(false);
    }
  }, []);

  useEffect(() => {
    const unregister = editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        updateToolbar();
        return false;
      },
      COMMAND_PRIORITY_CRITICAL,
    );
    return unregister;
  }, [editor, updateToolbar]);

  return (
    <div
      ref={toolbarRef}
      className={`eden-bubble-toolbar ${isVisible ? 'eden-bubble-toolbar-visible' : ''}`}
      style={{
        top: position.top,
        left: position.left,
      }}
    >
      <button
        type="button"
        className={`eden-bubble-btn ${isBold ? 'active' : ''}`}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
        disabled={readOnly}
        title="Bold (Ctrl+B)"
      >
        <strong>B</strong>
      </button>
      <button
        type="button"
        className={`eden-bubble-btn ${isItalic ? 'active' : ''}`}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
        disabled={readOnly}
        title="Italic (Ctrl+I)"
      >
        <em>I</em>
      </button>
      <button
        type="button"
        className={`eden-bubble-btn ${isUnderline ? 'active' : ''}`}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')}
        disabled={readOnly}
        title="Underline (Ctrl+U)"
      >
        <u>U</u>
      </button>
      <button
        type="button"
        className={`eden-bubble-btn ${isStrikethrough ? 'active' : ''}`}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')}
        disabled={readOnly}
        title="Strikethrough"
      >
        <s>S</s>
      </button>
    </div>
  );
}

BubbleToolbar.displayName = 'BubbleToolbar';
