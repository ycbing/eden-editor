/**
 * BlockHandle — drag handle and block action menu
 *
 * Appears on hover to the left of each block, allowing:
 * - Drag to reorder
 * - Quick actions (delete, duplicate, turn into)
 */

'use client';

import React, { useState, useRef } from 'react';
import './BlockHandle.css';

export interface BlockHandleProps {
  /** Block type */
  blockType?: string;
  /** Callback when block is deleted */
  onDelete?: () => void;
  /** Callback when block is duplicated */
  onDuplicate?: () => void;
  /** Callback when block is dragged */
  onDragStart?: (e: React.DragEvent) => void;
}

export function BlockHandle({
  blockType,
  onDelete,
  onDuplicate,
  onDragStart,
}: BlockHandleProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="eden-block-handle" draggable="true" onDragStart={onDragStart}>
      <button
        type="button"
        className="eden-block-handle-drag"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-label="Block actions"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="4" cy="3" r="1.5" />
          <circle cx="12" cy="3" r="1.5" />
          <circle cx="4" cy="8" r="1.5" />
          <circle cx="12" cy="8" r="1.5" />
          <circle cx="4" cy="13" r="1.5" />
          <circle cx="12" cy="13" r="1.5" />
        </svg>
      </button>

      {isMenuOpen && (
        <div className="eden-block-handle-menu">
          {onDuplicate && (
            <button
              type="button"
              className="eden-block-handle-menu-item"
              onClick={() => {
                onDuplicate();
                setIsMenuOpen(false);
              }}
            >
              Duplicate
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="eden-block-handle-menu-item eden-block-handle-menu-item-danger"
              onClick={() => {
                onDelete();
                setIsMenuOpen(false);
              }}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}

BlockHandle.displayName = 'BlockHandle';
