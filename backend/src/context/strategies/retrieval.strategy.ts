import { Injectable } from '@nestjs/common';
import type { ChatMessage } from '@llm-gateway/shared';
import type { ContextStrategyInput } from '../context.types';
import { combinedTimeline } from '../context.types';
import { EmbeddingService } from '../embedding.service';

const LOCAL_WINDOW = 5;
const TOP_K = 5;

@Injectable()
export class RetrievalContextStrategy {
  constructor(private readonly embeddings: EmbeddingService) {}

  async build(input: ContextStrategyInput): Promise<ChatMessage[]> {
    const full = combinedTimeline(input.history, input.newMessage);
    const query =
      input.newMessage.role === 'user'
        ? input.newMessage.content
        : full.filter((m) => m.role === 'user').slice(-1)[0]?.content ??
          input.newMessage.content;
    const vector = await this.embeddings.embedText(query);
    const matches = await this.embeddings.findTopSimilarByVector(
      input.sessionId,
      vector,
      TOP_K,
    );
    const local = full.slice(Math.max(0, full.length - LOCAL_WINDOW));
    if (matches.length === 0) {
      return local;
    }
    const block = matches
      .map((m) => `- (${m.role}) ${m.content}`)
      .join('\n');
    const system: ChatMessage = {
      role: 'system',
      content: `Relevant prior context (retrieved):\n${block}`,
    };
    return [system, ...local];
  }
}
