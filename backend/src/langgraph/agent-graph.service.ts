import { Injectable, OnModuleInit } from '@nestjs/common';
import { END, START, StateGraph } from '@langchain/langgraph';
import { ContextManagerService } from '../context/context-manager.service';
import { EvaluatorService } from '../evaluation/evaluator.service';
import { ProviderRegistryService } from '../providers/provider-registry.service';
import { RouterService } from '../router/router.service';
import { createEvaluateResponseNode } from './nodes/evaluate-response.node';
import { createExecuteLlmNode } from './nodes/execute-llm.node';
import { createPrepareContextNode } from './nodes/prepare-context.node';
import { createRecoveryNode } from './nodes/recovery.node';
import { createRouteRequestNode } from './nodes/route-request.node';
import { AgentAnnotation, type AgentState } from './state/agent-state';

type CompiledAgentGraph = {
  invoke: (input: AgentState) => Promise<AgentState>;
};

@Injectable()
export class AgentGraphService implements OnModuleInit {
  private compiled!: CompiledAgentGraph;

  constructor(
    private readonly contextManager: ContextManagerService,
    private readonly router: RouterService,
    private readonly registry: ProviderRegistryService,
    private readonly evaluator: EvaluatorService,
  ) {}

  onModuleInit(): void {
    const graph = new StateGraph(AgentAnnotation)
      .addNode('prepare_context', createPrepareContextNode(this.contextManager))
      .addNode('route_request', createRouteRequestNode(this.router))
      .addNode('execute_llm', createExecuteLlmNode(this.registry))
      .addNode('evaluate_response', createEvaluateResponseNode(this.evaluator))
      .addNode('recovery', createRecoveryNode(this.registry))
      .addEdge(START, 'prepare_context')
      .addEdge('prepare_context', 'route_request')
      .addEdge('route_request', 'execute_llm')
      .addEdge('execute_llm', 'evaluate_response')
      .addConditionalEdges(
        'evaluate_response',
        (state: AgentState) => {
          const score = state.evaluationResult?.overallScore ?? 1;
          if (score < 0.5 && state.retryCount < 1) {
            return 'recovery';
          }
          return END;
        },
        ['recovery', END],
      )
      .addEdge('recovery', 'execute_llm');

    this.compiled = graph.compile() as CompiledAgentGraph;
  }

  invoke(
    initial: Partial<AgentState> & Pick<AgentState, 'sessionId' | 'userMessage'>,
  ): Promise<AgentState> {
    return this.compiled.invoke({
      modelMaxTokens: 8192,
      preparedContext: null,
      routingDecision: null,
      llmResponse: null,
      evaluationResult: null,
      retryCount: 0,
      traces: [],
      ...initial,
    } as AgentState);
  }
}
