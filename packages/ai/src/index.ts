/**
 * Eden AI — Main Entry Point
 *
 * AI provider abstraction layer and command system for Eden Editor.
 */

// Provider interface and types
export type { AIProvider, CompletionOptions, CompletionResult } from './provider/AIProvider';

// OpenAI provider
export { OpenAIProvider } from './provider/OpenAIProvider';

// AI Command system
export {
  AICommandRegistry,
  type AICommand,
  type AICommandContext,
} from './commands/AICommandRegistry';

// Built-in AI commands
export { builtInCommands } from './commands/builtInCommands';

// AI Context builder
export { buildAIContext, type AIContext, type AIMetadata } from './context/AIContextBuilder';

// Streaming utilities
export { streamResponse } from './utils/stream';
