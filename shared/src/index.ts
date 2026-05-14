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
  /** Estimated tokens for the full transcript before strategy compression. */
  estimatedTokens: number;
  /** Estimated tokens for the messages actually sent to the model. */
  outputEstimatedTokens: number;
  /** outputEstimatedTokens / estimatedTokens (1 means no compression). */
  compressionRatio: number;
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
