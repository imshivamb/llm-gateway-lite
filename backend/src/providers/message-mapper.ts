import type { CoreMessage } from 'ai';
import type { ChatMessage } from '@llm-gateway/shared';

export function toCoreMessages(messages: ChatMessage[]): CoreMessage[] {
  return messages.map((message) => ({
    role: message.role,
    content: message.content,
  }));
}
