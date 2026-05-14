import { Injectable } from '@nestjs/common';
import type { ChatMessage, ContextStrategyKind, ModelConfig, PreparedContext } from '@llm-gateway/shared';
import { estimateTokens } from '@llm-gateway/shared';
import type { MessageEntity } from '../database/entities/message.entity';
import { MessagesService } from '../database/services/messages.service';
import type { ContextStrategyInput } from './context.types';
import { FullContextStrategy } from './strategies/full.strategy';
import { RetrievalContextStrategy } from './strategies/retrieval.strategy';
import { SlidingContextStrategy } from './strategies/sliding.strategy';

@Injectable()
export class ContextManagerService {
  constructor(
    private readonly messages: MessagesService,
    private readonly fullStrategy: FullContextStrategy,
    private readonly slidingStrategy: SlidingContextStrategy,
    private readonly retrievalStrategy: RetrievalContextStrategy,
  ) {}

  async prepareContext(
    sessionId: string,
    newMessage: ChatMessage,
    modelConfig: ModelConfig,
  ): Promise<PreparedContext> {
    const history = await this.messages.findBySessionOrdered(sessionId);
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
    const outputEstimatedTokens = this.estimateMessagesTokens(messages);
    const compressionRatio =
      estimatedTokens <= 0
        ? 1
        : Math.round(
            (outputEstimatedTokens / estimatedTokens) * 10_000,
          ) / 10_000;

    return {
      strategy,
      messages,
      tokenUsagePercent,
      estimatedTokens,
      outputEstimatedTokens,
      compressionRatio,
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

  private estimateMessagesTokens(messages: ChatMessage[]): number {
    return messages.reduce(
      (sum, message) => sum + estimateTokens(message.content),
      0,
    );
  }
}
