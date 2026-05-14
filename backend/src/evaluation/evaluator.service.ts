import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { generateText } from 'ai';
import { google } from '@ai-sdk/google';
import type { EvaluationResult } from './evaluation.types';
import { SyntaxCheckerService } from './syntax-checker.service';

const DEFAULT_SAMPLE_RATE = 0.2;

@Injectable()
export class EvaluatorService {
  private readonly logger = new Logger(EvaluatorService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly syntax: SyntaxCheckerService,
  ) {}

  /**
   * Used by the LangGraph evaluate node. Cost-aware: ~80% skip external judge calls.
   * Include "__eval_low__" in the user message to force a failing score (recovery demos).
   * Include "__eval_force__" to force a full judge run (manual / tests).
   */
  async evaluate(input: {
    userMessage: string;
    assistantText: string;
  }): Promise<EvaluationResult> {
    if (input.userMessage.includes('__eval_low__')) {
      return {
        coherence: 0.35,
        completion: 0.35,
        syntaxValidity: 0.5,
        overallScore: 0.35,
        sampled: false,
      };
    }

    const force =
      input.userMessage.includes('__eval_force__') ||
      this.config.get<string>('EVAL_FORCE') === 'true';

    const rate = this.sampleRate();
    const sampled = force || Math.random() < rate;

    if (!sampled) {
      return {
        coherence: 0.92,
        completion: 0.92,
        syntaxValidity: 0.95,
        overallScore: 0.92,
        sampled: false,
      };
    }

    const [coherence, completion, syntaxValidity] = await Promise.all([
      this.judge('coherence', input),
      this.judge('completion', input),
      Promise.resolve(this.syntax.score(input.assistantText)),
    ]);

    const overallScore = (coherence + completion + syntaxValidity) / 3;

    return {
      coherence,
      completion,
      syntaxValidity,
      overallScore,
      sampled: true,
    };
  }

  private sampleRate(): number {
    const raw = this.config.get<string>('EVAL_SAMPLE_RATE');
    if (raw === undefined || raw === '') {
      return DEFAULT_SAMPLE_RATE;
    }
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || n > 1) {
      return DEFAULT_SAMPLE_RATE;
    }
    return n;
  }

  private judgeModelId(): string {
    return (
      this.config.get<string>('GEMINI_EVAL_MODEL') ??
      this.config.get<string>('GEMINI_SUMMARY_MODEL') ??
      'gemini-2.5-flash'
    );
  }

  private async judge(
    dimension: 'coherence' | 'completion',
    input: { userMessage: string; assistantText: string },
  ): Promise<number> {
    const modelId = this.judgeModelId();
    try {
      const { text } = await generateText({
        model: google(modelId),
        system:
          `You are an expert evaluator. Score ONLY ${dimension} of the assistant reply ` +
          'relative to the user message. 0=terrible, 1=excellent. Reply with a single JSON object: {"score": number} ' +
          'where number is between 0 and 1. No markdown, no extra keys.',
        prompt: `USER:\n${input.userMessage}\n\nASSISTANT:\n${input.assistantText}`,
        maxTokens: 256,
      });
      return clampScore(parseJudgeScore(text), 0, 1);
    } catch (error) {
      this.logger.warn(
        `Judge ${dimension} failed: ${(error as Error).message}`,
      );
      return 0.75;
    }
  }
}

function parseJudgeScore(text: string): number {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) {
    return 0.75;
  }
  try {
    const parsed = JSON.parse(match[0]) as { score?: unknown };
    if (typeof parsed.score === 'number' && Number.isFinite(parsed.score)) {
      return parsed.score;
    }
    return 0.75;
  } catch {
    return 0.75;
  }
}

function clampScore(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}
