import type { LLMResponse, LLMUsage } from '@llm-gateway/shared';

type RawUsage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
} | undefined;

export function normalizeUsage(usage: RawUsage): LLMUsage {
  if (!usage) {
    return {
      promptTokens: null,
      completionTokens: null,
      totalTokens: null,
    };
  }

  const total =
    typeof usage.totalTokens === 'number'
      ? usage.totalTokens
      : typeof usage.promptTokens === 'number' &&
          typeof usage.completionTokens === 'number'
        ? usage.promptTokens + usage.completionTokens
        : null;

  return {
    promptTokens:
      typeof usage.promptTokens === 'number' ? usage.promptTokens : null,
    completionTokens:
      typeof usage.completionTokens === 'number'
        ? usage.completionTokens
        : null,
    totalTokens: total,
  };
}

export function buildResponse(input: {
  content: string;
  usage: LLMUsage;
  latencyMs: number;
  provider: string;
  model: string;
}): LLMResponse {
  return {
    content: input.content,
    usage: input.usage,
    latencyMs: input.latencyMs,
    provider: input.provider,
    model: input.model,
  };
}
