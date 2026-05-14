import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { generateText, streamText } from 'ai';
import { google } from '@ai-sdk/google';
import type { ChatMessage, LLMResponse } from '@llm-gateway/shared';
import { toCoreMessages } from './message-mapper';
import type { LLMProvider } from './provider.interface';
import { buildResponse, normalizeUsage } from './response.util';
import { withRetries } from './retry';

const MAX_LLM_RETRIES = 2;

export class GeminiProvider implements LLMProvider {
  private readonly logger = new Logger(GeminiProvider.name);

  readonly providerId = 'google';

  constructor(
    private readonly config: ConfigService,
    private readonly modelId: string,
  ) {}

  get model(): string {
    return this.modelId;
  }

  async generate(messages: ChatMessage[]): Promise<LLMResponse> {
    const started = Date.now();
    const result = await withRetries(
      `gemini:generate:${this.modelId}`,
      MAX_LLM_RETRIES,
      async () =>
        generateText({
          model: google(this.modelId),
          messages: toCoreMessages(messages),
        }),
    );

    return buildResponse({
      content: result.text,
      usage: normalizeUsage(result.usage),
      latencyMs: Date.now() - started,
      provider: this.providerId,
      model: this.modelId,
    });
  }

  async *stream(
    messages: ChatMessage[],
  ): AsyncGenerator<string, void, unknown> {
    const textStream = await withRetries(
      `gemini:stream:${this.modelId}`,
      MAX_LLM_RETRIES,
      async () =>
        streamText({
          model: google(this.modelId),
          messages: toCoreMessages(messages),
        }),
    );

    for await (const delta of textStream.textStream) {
      yield delta;
    }
  }

  async ping(): Promise<boolean> {
    try {
      await withRetries(`gemini:ping:${this.modelId}`, MAX_LLM_RETRIES, async () =>
        generateText({
          model: google(this.modelId),
          messages: [{ role: 'user', content: 'ping' }],
          maxTokens: 8,
        }),
      );
      return true;
    } catch (error) {
      this.logger.warn(`Gemini ping failed: ${(error as Error).message}`);
      return false;
    }
  }
}
