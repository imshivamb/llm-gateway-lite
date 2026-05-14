import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { generateText, streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import type { ChatMessage, LLMResponse } from '@llm-gateway/shared';
import { toCoreMessages } from './message-mapper';
import type { LLMProvider } from './provider.interface';
import { buildResponse, normalizeUsage } from './response.util';
import { withRetries } from './retry';

const MAX_LLM_RETRIES = 2;

export class OpenAiProvider implements LLMProvider {
  private readonly logger = new Logger(OpenAiProvider.name);

  readonly providerId = 'openai';

  constructor(private readonly config: ConfigService) {}

  get model(): string {
    return (
      this.config.get<string>('OPENAI_CHAT_MODEL') ?? 'gpt-5.4-nano'
    );
  }

  private languageModel() {
    return openai(this.model);
  }

  async generate(messages: ChatMessage[]): Promise<LLMResponse> {
    const started = Date.now();
    const result = await withRetries(
      `openai:generate:${this.model}`,
      MAX_LLM_RETRIES,
      async () =>
        generateText({
          model: this.languageModel(),
          messages: toCoreMessages(messages),
        }),
    );

    return buildResponse({
      content: result.text,
      usage: normalizeUsage(result.usage),
      latencyMs: Date.now() - started,
      provider: this.providerId,
      model: this.model,
    });
  }

  async *stream(
    messages: ChatMessage[],
  ): AsyncGenerator<string, void, unknown> {
    const textStream = await withRetries(
      `openai:stream:${this.model}`,
      MAX_LLM_RETRIES,
      async () =>
        streamText({
          model: this.languageModel(),
          messages: toCoreMessages(messages),
        }),
    );

    for await (const delta of textStream.textStream) {
      yield delta;
    }
  }

  async ping(): Promise<boolean> {
    try {
      await withRetries(`openai:ping:${this.model}`, MAX_LLM_RETRIES, async () =>
        generateText({
          model: this.languageModel(),
          messages: [{ role: 'user', content: 'ping' }],
          maxTokens: 8,
        }),
      );
      return true;
    } catch (error) {
      this.logger.warn(`OpenAI ping failed: ${(error as Error).message}`);
      return false;
    }
  }
}
