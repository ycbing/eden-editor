/**
 * AI Provider Interface — the core abstraction for AI backends
 */

export interface CompletionOptions {
  /** System prompt / instructions */
  systemPrompt?: string;
  /** Temperature (0-1) */
  temperature?: number;
  /** Max tokens to generate */
  maxTokens?: number;
  /** Stop sequences */
  stop?: string[];
  /** Model identifier */
  model?: string;
}

export interface CompletionResult {
  /** Generated text */
  text: string;
  /** Whether the response was truncated */
  truncated: boolean;
  /** Usage info (if available) */
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

/**
 * AI Provider — the main abstraction for Eden's AI capabilities.
 *
 * Implement this interface to add support for different AI backends.
 * Zero runtime dependencies — pure TypeScript interfaces.
 */
export interface AIProvider {
  /** Human-readable provider name */
  name: string;

  /**
   * Stream text completion — yields text chunks as they arrive.
   * Used for real-time AI writing (continue, rewrite, polish, etc.)
   */
  streamComplete(
    prompt: string,
    options?: CompletionOptions,
  ): AsyncGenerator<string, void, unknown>;

  /**
   * Non-streaming completion — returns the full result.
   * Used for operations that need the full text at once (summarize, translate, etc.)
   */
  complete(prompt: string, options?: CompletionOptions): Promise<CompletionResult>;

  /**
   * Optional: Understand/analyze an image.
   * Used for multimodal AI features.
   */
  understandImage?(image: Blob, prompt: string): Promise<string>;
}
