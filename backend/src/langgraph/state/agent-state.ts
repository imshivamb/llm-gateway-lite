import { Annotation } from '@langchain/langgraph';
import type { PreparedContext, LLMResponse } from '@llm-gateway/shared';
import type { EvaluationResult } from '../../evaluation/evaluation.types';
import type { TraceStep } from '../../observability/trace.types';
import type { RoutingDecision } from '../../router/routing.types';

export const AgentAnnotation = Annotation.Root({
  sessionId: Annotation<string>(),
  userMessage: Annotation<string>(),
  modelMaxTokens: Annotation<number>(),
  preparedContext: Annotation<PreparedContext | null>(),
  routingDecision: Annotation<RoutingDecision | null>(),
  llmResponse: Annotation<LLMResponse | null>(),
  evaluationResult: Annotation<EvaluationResult | null>(),
  retryCount: Annotation<number>(),
  traces: Annotation<TraceStep[]>({
    reducer: (left, right) => {
      const batch = Array.isArray(right) ? right : [right];
      return left.concat(batch);
    },
    default: () => [],
  }),
});

export type AgentState = typeof AgentAnnotation.State;
