import type { EvaluatorService } from '../../evaluation/evaluator.service';
import { AgentAnnotation } from '../state/agent-state';
import { trace } from '../../observability/trace.types';

export function createEvaluateResponseNode(evaluator: EvaluatorService) {
  return async (state: typeof AgentAnnotation.State) => {
    const response = state.llmResponse;
    if (!response) {
      throw new Error('evaluate_response: missing llm response');
    }
    const evaluationResult = await evaluator.evaluate({
      userMessage: state.userMessage,
      assistantText: response.content,
    });
    return {
      evaluationResult,
      traces: [
        trace(
          'evaluate_response',
          `overall=${evaluationResult.overallScore.toFixed(3)}`,
        ),
      ],
    };
  };
}
