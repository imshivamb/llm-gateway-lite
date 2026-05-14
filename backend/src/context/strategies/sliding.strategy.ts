import { Injectable } from '@nestjs/common';
import type { ChatMessage } from '@llm-gateway/shared';
import type { ContextStrategyInput } from '../context.types';
import { combinedTimeline } from '../context.types';
import { SummarizerService } from '../summarizer.service';

const TAIL_SIZE = 10;

@Injectable()
export class SlidingContextStrategy {
  constructor(private readonly summarizer: SummarizerService) {}

  async build(input: ContextStrategyInput): Promise<ChatMessage[]> {
    const full = combinedTimeline(input.history, input.newMessage);
    if (full.length <= TAIL_SIZE) {
      return full;
    }
    const older = full.slice(0, full.length - TAIL_SIZE);
    const tail = full.slice(full.length - TAIL_SIZE);
    const summary = await this.summarizer.summarizeTurns(older);
    const system: ChatMessage = {
      role: 'system',
      content: `Condensed prior conversation:\n${summary}`,
    };
    return [system, ...tail];
  }
}
