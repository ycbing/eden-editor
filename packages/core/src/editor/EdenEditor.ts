/**
 * Eden Editor — Core initialization and factory
 */

import { createEditor, type LexicalEditor } from 'lexical';
import type { EdenEditorConfig, EdenEditorInstance, EditorTheme } from '../types';
import { registerDefaultNodes } from '../nodes/registerNodes';
import { registerDefaultCommands } from '../commands';
import { applyTheme } from './theme';

export type { EdenEditorConfig };

let currentTheme: EditorTheme = 'light';

/**
 * Create and initialize an Eden Editor instance.
 */
export function createEdenEditor(config: EdenEditorConfig): EdenEditorInstance {
  if (!config.rootElement) {
    throw new Error('Eden Editor: rootElement is required');
  }

  currentTheme = config.theme || 'light';
  applyTheme(config.rootElement, currentTheme);

  const editor: LexicalEditor = createEditor({
    namespace: config.namespace || 'EdenEditor',
    nodes: [],
    onError: config.onError || ((error: Error) => console.error(error)),
    theme: {},
    editable: !config.readOnly,
  });

  // Register built-in node types
  registerDefaultNodes(editor);

  // Register default keyboard shortcuts and commands
  registerDefaultCommands(editor);

  return {
    editor,
    getRootElement: () => config.rootElement,
    destroy: () => {
      editor.setRootElement(null);
    },
    getTheme: () => currentTheme,
    setTheme: (theme: EditorTheme) => {
      currentTheme = theme;
      if (config.rootElement) {
        applyTheme(config.rootElement, theme);
      }
    },
  };
}
