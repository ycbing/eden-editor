/**
 * Prompt Builder — fills in template variables with context values
 */

import type { AICommandContext } from './AICommandRegistry';

/**
 * Build a prompt from a template and context.
 *
 * Template variables:
 * - {{selectedText}} — currently selected text
 * - {{context}} — surrounding context (before + after selection)
 * - {{userInput}} — additional user instruction
 * - {{fullText}} — full document text
 * - {{outline}} — document outline
 */
export function buildPrompt(template: string, ctx: AICommandContext): string {
  return template
    .replace(/\{\{selectedText\}\}/g, ctx.selectedText || '')
    .replace(/\{\{context\}\}/g, ctx.context.surroundingText || ctx.fullText || '')
    .replace(/\{\{userInput\}\}/g, ctx.userInput || '')
    .replace(/\{\{fullText\}\}/g, ctx.fullText)
    .replace(/\{\{outline\}\}/g, ctx.context.documentOutline || '');
}
