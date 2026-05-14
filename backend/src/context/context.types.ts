import type { ChatMessage } from '@llm-gateway/shared';
import type { MessageEntity } from '../database/entities/message.entity';

export interface ContextStrategyInput {
  sessionId: string;
  history: MessageEntity[];
  newMessage: ChatMessage;
  tokenUsagePercent: number;
  estimatedTokens: number;
  modelMaxTokens: number;
}

export function historyToChatMessages(history: MessageEntity[]): ChatMessage[] {
  return history.map((row) => ({
    role: row.role as ChatMessage['role'],
    content: row.content,
  }));
}

export function combinedTimeline(
  history: MessageEntity[],
  newMessage: ChatMessage,
): ChatMessage[] {
  return [...historyToChatMessages(history), newMessage];
}
