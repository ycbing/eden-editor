/**
 * Built-in AI commands — continue, rewrite, polish, translate, expand, summarize
 */

import type { AICommand, AICommandContext } from './AICommandRegistry';
import { buildPrompt } from './promptBuilder';

function createStreamingCommand(
  base: Omit<AICommand, 'execute'>,
): AICommand {
  return {
    ...base,
    execute: async function* (ctx: AICommandContext) {
      const prompt = buildPrompt(base.promptTemplate, ctx);
      yield* ctx.provider.streamComplete(prompt, {
        systemPrompt: base.systemPrompt,
      });
    },
  };
}

export const builtInCommands: AICommand[] = [
  createStreamingCommand({
    key: 'continue',
    label: 'Continue Writing',
    description: 'AI continues writing from where you stopped',
    icon: 'sparkle',
    category: 'write',
    requiresSelection: false,
    promptTemplate:
      'Continue writing the following text naturally. Maintain the same style, tone, and context.\n\n{{context}}',
    systemPrompt:
      'You are an expert writing assistant. Continue the text naturally and coherently. Match the existing style and tone exactly.',
  }),

  createStreamingCommand({
    key: 'rewrite',
    label: 'Rewrite',
    description: 'Rewrite selected text in a different way',
    icon: 'pencil',
    category: 'rewrite',
    requiresSelection: true,
    promptTemplate:
      'Rewrite the following text. Keep the same meaning but express it differently:\n\n{{selectedText}}',
    systemPrompt:
      'You are an expert writing assistant. Rewrite the text while preserving its core meaning. Keep it natural and readable.',
  }),

  createStreamingCommand({
    key: 'polish',
    label: 'Polish',
    description: 'Fix grammar and improve expression',
    icon: 'sparkle',
    category: 'rewrite',
    requiresSelection: true,
    promptTemplate:
      'Polish and improve the following text. Fix grammar issues, improve word choice, and enhance readability:\n\n{{selectedText}}',
    systemPrompt:
      'You are a professional editor. Polish the text by fixing grammar, improving clarity, and enhancing expression. Keep the original meaning intact. Return only the polished text.',
  }),

  createStreamingCommand({
    key: 'translate',
    label: 'Translate',
    description: 'Translate selected text to another language',
    icon: 'globe',
    category: 'translate',
    requiresSelection: true,
    promptTemplate:
      'Translate the following text. If the target language is specified, translate to that language. Otherwise, detect the language and translate to English:\n\n{{selectedText}}\n\nTarget language: {{userInput}}',
    systemPrompt:
      'You are a professional translator. Provide accurate, natural translations that preserve the original tone and style.',
  }),

  createStreamingCommand({
    key: 'expand',
    label: 'Expand',
    description: 'Expand on the selected text with more details',
    icon: 'maximize',
    category: 'rewrite',
    requiresSelection: true,
    promptTemplate:
      'Expand the following text with more details, examples, and explanations:\n\n{{selectedText}}',
    systemPrompt:
      'You are an expert writing assistant. Expand on the given text by adding relevant details, examples, and deeper explanations. Maintain the same style and tone.',
  }),

  createStreamingCommand({
    key: 'summarize',
    label: 'Summarize',
    description: 'Summarize the selected text concisely',
    icon: 'minimize',
    category: 'rewrite',
    requiresSelection: true,
    promptTemplate:
      'Summarize the following text concisely, keeping only the key points:\n\n{{selectedText}}',
    systemPrompt:
      'You are a summarization expert. Create a concise summary that captures all key points. Be brief but complete.',
  }),
];
