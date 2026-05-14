import { Injectable } from '@nestjs/common';
import type { ChatMessage } from '@llm-gateway/shared';
import {
  type ContextStrategyInput,
  combinedTimeline,
} from '../context.types';

@Injectable()
export class FullContextStrategy {
  async build(input: ContextStrategyInput): Promise<ChatMessage[]> {
    return combinedTimeline(input.history, input.newMessage);
  }
}
