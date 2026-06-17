/**
 * Eden Editor Core — Main Entry Point
 *
 * Re-exports all public APIs from the core package.
 */

// Editor initialization
export { createEdenEditor, type EdenEditorConfig } from './editor/EdenEditor';

// Plugin system
export { registerPlugin, getPlugin, unregisterPlugin, type EdenPlugin, type PluginContext } from './plugins';

// Block types — built-in block definitions
export { blockDefinitions, type BlockDefinition } from './blocks/BlockRegistry';

// Nodes
export { HeadingNode } from './nodes/HeadingNode';
export { ListNode, ListItemNode } from './nodes/ListNode';
export { CodeNode } from './nodes/CodeNode';
export { QuoteNode } from './nodes/QuoteNode';
export { HorizontalRuleNode } from './nodes/HorizontalRuleNode';
export { CalloutNode, $createCalloutNode, $isCalloutNode } from './nodes/CalloutNode';
export { ToggleNode, $createToggleNode, $isToggleNode } from './nodes/ToggleNode';
export { CodeBlockNode, $createCodeBlockNode, $isCodeBlockNode } from './nodes/CodeBlockNode';

// Commands
export { toggleBold, toggleItalic, toggleUnderline, toggleStrikethrough } from './commands/formatCommands';
export { insertCodeBlock } from './commands/blockInsertCommands';

// Types
export type { EditorTheme, EdenEditorInstance } from './types';

// Slash command registry
export { SlashCommandRegistry, type SlashCommand } from './slash-commands/SlashCommandRegistry';

// CSS styles entry point (import separately: import '@eden-ui/core/styles')
import './styles/editor.css';
