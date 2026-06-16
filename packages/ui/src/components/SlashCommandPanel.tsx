/**
 * SlashCommandPanel — command palette triggered by typing '/'
 *
 * Features:
 * - Search/filter commands
 * - Icon + label + description for each command
 * - Keyboard navigation (up/down/enter)
 * - Grouped by category
 */

'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { LexicalEditor } from 'lexical';
import { SlashCommandRegistry } from '@eden-ui/core';
import './SlashCommandPanel.css';

export interface SlashCommandPanelProps {
  /** The Lexical editor instance */
  editor: LexicalEditor;
  /** Whether the panel is visible */
  isOpen: boolean;
  /** Close callback */
  onClose: () => void;
  /** Current search query (the text typed after '/') */
  query?: string;
}

export function SlashCommandPanel({
  editor,
  isOpen,
  onClose,
  query = '',
}: SlashCommandPanelProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [localQuery, setLocalQuery] = useState(query);
  const panelRef = useRef<HTMLDivElement>(null);

  const commands = useMemo(() => {
    if (!localQuery.trim()) return SlashCommandRegistry.getAll();
    return SlashCommandRegistry.search(localQuery);
  }, [localQuery]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [commands]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < commands.length - 1 ? prev + 1 : 0,
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : commands.length - 1,
          );
          break;
        case 'Enter':
          e.preventDefault();
          if (commands[selectedIndex]) {
            commands[selectedIndex].execute(editor);
            onClose();
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, commands, selectedIndex, editor, onClose]);

  if (!isOpen || commands.length === 0) return null;

  return (
    <div ref={panelRef} className="eden-slash-panel">
      <div className="eden-slash-panel-header">
        {localQuery && (
          <input
            type="text"
            className="eden-slash-search"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Search commands..."
            autoFocus
          />
        )}
      </div>
      <div className="eden-slash-panel-list">
        {commands.map((cmd, index) => (
          <button
            key={cmd.key}
            type="button"
            className={`eden-slash-item ${index === selectedIndex ? 'eden-slash-item-selected' : ''}`}
            onClick={() => {
              cmd.execute(editor);
              onClose();
            }}
            onMouseEnter={() => setSelectedIndex(index)}
          >
            <span className="eden-slash-item-icon">{getIcon(cmd.icon)}</span>
            <div className="eden-slash-item-content">
              <span className="eden-slash-item-label">{cmd.label}</span>
              <span className="eden-slash-item-desc">{cmd.description}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Simple icon resolver — returns an emoji/icon for each command icon type.
 */
function getIcon(icon: string): string {
  const iconMap: Record<string, string> = {
    heading: '🅰️',
    paragraph: '📝',
    bulletList: '•',
    orderedList: '1.',
    code: '⌨️',
    quote: '❝',
    horizontalRule: '—',
    sparkle: '✨',
    pencil: '✏️',
    globe: '🌐',
    maximize: '📈',
    minimize: '📉',
  };
  return iconMap[icon] || '📦';
}

SlashCommandPanel.displayName = 'SlashCommandPanel';
