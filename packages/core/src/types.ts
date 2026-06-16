/**
 * Core types for Eden Editor
 */

export interface EdenEditorInstance {
  /** The underlying Lexical editor instance */
  readonly editor: import('lexical').LexicalEditor;
  /** Get the root element */
  getRootElement(): HTMLElement | null;
  /** Destroy the editor and clean up */
  destroy(): void;
  /** Get current theme */
  getTheme(): EditorTheme;
  /** Set theme */
  setTheme(theme: EditorTheme): void;
}

export type EditorTheme = 'light' | 'dark' | string;

export interface EdenEditorConfig {
  /** Root element to mount the editor into */
  rootElement: HTMLElement | null;
  /** Initial content as JSON (Lexical editor state) */
  initialConfig?: Record<string, unknown>;
  /** Editor theme (default: 'light') */
  theme?: EditorTheme;
  /** Whether the editor is read-only */
  readOnly?: boolean;
  /** Custom namespace for CSS classes */
  namespace?: string;
  /** Error handler */
  onError?: (error: Error) => void;
}
