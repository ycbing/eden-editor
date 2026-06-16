/**
 * Streaming utilities for AI responses
 */

/**
 * Collect a streaming response into a single string.
 */
export async function streamResponse(
  stream: AsyncGenerator<string, void, unknown>,
): Promise<string> {
  const chunks: string[] = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return chunks.join('');
}

/**
 * Create a callback-based streaming helper.
 */
export function createStreamCallback(
  stream: AsyncGenerator<string, void, unknown>,
  onChunk: (text: string) => void,
  onComplete: (fullText: string) => void,
  onError: (error: Error) => void,
): void {
  const chunks: string[] = [];
  const run = async () => {
    try {
      for await (const chunk of stream) {
        chunks.push(chunk);
        onChunk(chunk);
      }
      onComplete(chunks.join(''));
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  };
  run();
}
