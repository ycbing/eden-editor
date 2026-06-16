/**
 * EdenToolbar — formatting toolbar for Eden Editor
 *
 * A flexible toolbar component that can be used as a bubble toolbar
 * (floating near selection) or as a fixed toolbar.
 */

'use client';

import React, { useCallback } from 'react';
import type { LexicalEditor } from 'lexical';
import {
  FORMAT_TEXT_COMMAND,
  SELECTION_CHANGE_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
  $getSelection,
  $isRangeSelection,
} from 'lexical';
import type { EditorTheme } from '@eden-ui/core';
import './EdenToolbar.css';

export interface EdenToolbarProps {
  /** The Lexical editor instance */
  editor: LexicalEditor;
  /** Whether the editor is in read-only mode */
  readOnly?: boolean;
  /** Current theme */
  theme?: EditorTheme;
  /** Additional class name */
  className?: string;
  /** Whether to show the toolbar */
  visible?: boolean;
}

interface ToolbarButtonProps {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
}

function ToolbarButton({ label, icon, active, onClick, disabled }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      className={`eden-toolbar-btn ${active ? 'eden-toolbar-btn-active' : ''}`}
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
    >
      {icon}
    </button>
  );
}

export function EdenToolbar({
  editor,
  readOnly = false,
  className,
}: EdenToolbarProps) {
  const [isBold, setIsBold] = React.useState(false);
  const [isItalic, setIsItalic] = React.useState(false);
  const [isUnderline, setIsUnderline] = React.useState(false);
  const [isStrikethrough, setIsStrikethrough] = React.useState(false);

  const updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      setIsBold(selection.hasFormat('bold'));
      setIsItalic(selection.hasFormat('italic'));
      setIsUnderline(selection.hasFormat('underline'));
      setIsStrikethrough(selection.hasFormat('strikethrough'));
    }
  }, []);

  React.useEffect(() => {
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        updateToolbar();
        return false;
      },
      COMMAND_PRIORITY_CRITICAL,
    );
  }, [editor, updateToolbar]);

  return (
    <div className={`eden-toolbar ${className || ''}`}>
      <div className="eden-toolbar-group">
        <ToolbarButton
          label="Bold"
          icon={<strong>B</strong>}
          active={isBold}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
          disabled={readOnly}
        />
        <ToolbarButton
          label="Italic"
          icon={<em>I</em>}
          active={isItalic}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
          disabled={readOnly}
        />
        <ToolbarButton
          label="Underline"
          active={isUnderline}
          icon={<u>U</u>}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')}
          disabled={readOnly}
        />
        <ToolbarButton
          label="Strikethrough"
          active={isStrikethrough}
          icon={<s>S</s>}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')}
          disabled={readOnly}
        />
      </div>
    </div>
  );
}

EdenToolbar.displayName = 'EdenToolbar';
