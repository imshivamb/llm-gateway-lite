export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ModelConfig {
  maxTokens: number;
}

export type ContextStrategyKind = 'full' | 'sliding' | 'retrieval';

export interface PreparedContext {
  strategy: ContextStrategyKind;
  messages: ChatMessage[];
  tokenUsagePercent: number;
  estimatedTokens: number;
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
