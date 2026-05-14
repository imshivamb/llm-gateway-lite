import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { generateText } from 'ai';
import { google } from '@ai-sdk/google';
import type { ChatMessage } from '@llm-gateway/shared';

@Injectable()
export class SummarizerService {
  private readonly logger = new Logger(SummarizerService.name);

  constructor(private readonly config: ConfigService) {}

  async summarizeTurns(messages: ChatMessage[]): Promise<string> {
    const modelId =
      this.config.get<string>('GEMINI_SUMMARY_MODEL') ?? 'gemini-2.5-flash';
    const transcript = messages
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n');
    try {
      const { text } = await generateText({
        model: google(modelId),
        system:
          'Summarize the conversation turns below for downstream context. ' +
          'Preserve decisions, constraints, entities, and open questions. ' +
          'Be concise and neutral.',
        prompt: transcript,
        maxTokens: 1024,
      });
      return text.trim();
    } catch (err) {
      this.logger.warn(
        `Gemini summarization failed; falling back to truncation. ${(err as Error).message}`,
      );
      const fallback = transcript.slice(-4000);
      return `[Summary fallback — model error]\n${fallback}`;
    }
  }
}
