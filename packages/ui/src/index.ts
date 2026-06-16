/**
 * Eden UI — Main Entry Point
 *
 * UI components for Eden Editor: toolbar, slash command panel, block handle, theme.
 * Pure CSS Variables theme system — no CSS-in-JS.
 */

// Components
export { BubbleToolbar, type BubbleToolbarProps } from './components/BubbleToolbar';
export { SlashCommandPanel, type SlashCommandPanelProps } from './components/SlashCommandPanel';
export { BlockHandle, type BlockHandleProps } from './components/BlockHandle';

// Theme
export { ThemeProvider, type ThemeProviderProps, useThemeContext } from './theme/ThemeProvider';
