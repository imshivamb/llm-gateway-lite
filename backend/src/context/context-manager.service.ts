import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { ChatMessage, ContextStrategyKind, ModelConfig, PreparedContext } from '@llm-gateway/shared';
import { estimateTokens } from '@llm-gateway/shared';
import { Repository } from 'typeorm';
import { MessageEntity } from '../database/entities/message.entity';
import type { ContextStrategyInput } from './context.types';
import { FullContextStrategy } from './strategies/full.strategy';
import { SlidingContextStrategy } from './strategies/sliding.strategy';
import { RetrievalContextStrategy } from './strategies/retrieval.strategy';

@Injectable()
export class ContextManagerService {
  constructor(
    @InjectRepository(MessageEntity)
    private readonly messages: Repository<MessageEntity>,
    private readonly fullStrategy: FullContextStrategy,
    private readonly slidingStrategy: SlidingContextStrategy,
    private readonly retrievalStrategy: RetrievalContextStrategy,
  ) {}

  async prepareContext(
    sessionId: string,
    newMessage: ChatMessage,
    modelConfig: ModelConfig,
  ): Promise<PreparedContext> {
    const history = await this.messages.find({
      where: { sessionId },
      order: { createdAt: 'ASC' },
    });
    const estimatedTokens = this.estimateConversationTokens(
      history,
      newMessage,
    );
    const tokenUsagePercent = Math.min(
      100,
      (estimatedTokens / modelConfig.maxTokens) * 100,
    );
    const input: ContextStrategyInput = {
      sessionId,
      history,
      newMessage,
      tokenUsagePercent,
      estimatedTokens,
      modelMaxTokens: modelConfig.maxTokens,
    };
    let strategy: ContextStrategyKind;
    let messages: ChatMessage[];
    if (tokenUsagePercent < 35) {
      strategy = 'full';
      messages = await this.fullStrategy.build(input);
    } else if (tokenUsagePercent <= 75) {
      strategy = 'sliding';
      messages = await this.slidingStrategy.build(input);
    } else {
      strategy = 'retrieval';
      messages = await this.retrievalStrategy.build(input);
    }
    return {
      strategy,
      messages,
      tokenUsagePercent,
      estimatedTokens,
    };
  }

  private estimateConversationTokens(
    history: MessageEntity[],
    newMessage: ChatMessage,
  ): number {
    let total = estimateTokens(newMessage.content);
    for (const row of history) {
      total += estimateTokens(row.content);
    }
    return total;
  }
}
