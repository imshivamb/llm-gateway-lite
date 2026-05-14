import { Injectable } from '@nestjs/common';
import type { EvaluationResult } from './evaluation.types';

/**
 * Session 6 stub — Session 7 replaces with Gemini judge + syntax parser + sampling.
 * Include "__eval_low__" in the user message to force recovery path for demos.
 */
@Injectable()
export class EvaluatorService {
  async evaluate(input: {
    userMessage: string;
    assistantText: string;
  }): Promise<EvaluationResult> {
    const forceLow = input.userMessage.includes('__eval_low__');
    if (forceLow) {
      return {
        coherence: 0.35,
        completion: 0.35,
        syntaxValidity: 0.5,
        overallScore: 0.35,
        sampled: false,
      };
    }
    return {
      coherence: 0.88,
      completion: 0.9,
      syntaxValidity: 0.95,
      overallScore: 0.89,
      sampled: false,
    };
  }
}
