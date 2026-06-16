/**
 * Eden Editor React — Main Entry Point
 *
 * React 18/19 hooks and components for Eden Editor.
 * Headless core + optional UI.
 */

// Hooks
export { useEdenEditor, type UseEdenEditorOptions, type UseEdenEditorReturn } from './hooks/useEdenEditor';
export { useAIContext, type UseAIContextOptions } from './hooks/useAIContext';
export { useTheme, type ThemeType } from './hooks/useTheme';

// Components
export { EdenEditor, type EdenEditorProps } from './components/EdenEditor';
export { EdenToolbar, type EdenToolbarProps } from './components/EdenToolbar';
