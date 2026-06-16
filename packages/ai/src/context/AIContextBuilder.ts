/**
 * AI Context Builder — automatically constructs rich context for AI commands
 */

export interface AIMetadata {
  title?: string;
  language?: string;
  tags?: string[];
}

export interface AIContext {
  /** Currently selected text (if any) */
  selectedText?: string;
  /** Text before and after selection (~500 chars each side) */
  surroundingText?: string;
  /** Structured outline of the full document */
  documentOutline?: string;
  /** Document metadata */
  metadata?: AIMetadata;
}

/**
 * Build AI context from editor state.
 *
 * This function should be called by the framework adapter (e.g., React hook)
 * to gather context from the Lexical editor before dispatching to an AI command.
 *
 * @param getSelectedText - Function that returns the current selected text
 * @param getFullText - Function that returns the full document text
 * @param selectionOffset - Character offset of selection start
 * @param metadata - Optional document metadata
 */
export function buildAIContext(options: {
  getSelectedText: () => string | undefined;
  getFullText: () => string;
  selectionOffset?: number;
  metadata?: AIMetadata;
}): AIContext {
  const { getSelectedText, getFullText, selectionOffset, metadata } = options;
  const fullText = getFullText();
  const selectedText = getSelectedText();

  let surroundingText: string | undefined;
  if (selectedText !== undefined && selectionOffset !== undefined) {
    const contextWindow = 500;
    const beforeStart = Math.max(0, selectionOffset - contextWindow);
    const afterEnd = Math.min(
      fullText.length,
      selectionOffset + selectedText.length + contextWindow,
    );
    surroundingText =
      fullText.slice(beforeStart, selectionOffset) +
      '【...】' +
      fullText.slice(selectionOffset + selectedText.length, afterEnd);
  }

  return {
    selectedText,
    surroundingText,
    documentOutline: buildOutline(fullText),
    metadata,
  };
}

/**
 * Build a simple text outline from the document text.
 * Looks for patterns like headings, bullet points, etc.
 */
function buildOutline(text: string): string {
  const lines = text.split('\n').filter((l) => l.trim());
  const outline: string[] = [];

  for (const line of lines.slice(0, 50)) {
    // Simple heading detection
    if (/^#{1,6}\s/.test(line)) {
      outline.push(line.trim());
    } else if (/^[-*]\s/.test(line)) {
      outline.push('• ' + line.replace(/^[-*]\s/, '').trim());
    } else if (/^\d+\.\s/.test(line)) {
      outline.push(line.trim());
    } else if (line.length > 20) {
      // Truncate long paragraphs
      outline.push(line.slice(0, 80) + (line.length > 80 ? '...' : ''));
    }
  }

  return outline.join('\n');
}
