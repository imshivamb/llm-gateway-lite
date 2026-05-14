import type { ChatMessage, LLMResponse } from '@llm-gateway/shared';

export interface LLMProvider {
  readonly providerId: string;
  readonly model: string;

  generate(messages: ChatMessage[]): Promise<LLMResponse>;

  stream(messages: ChatMessage[]): AsyncGenerator<string, void, unknown>;

  ping(): Promise<boolean>;
}
