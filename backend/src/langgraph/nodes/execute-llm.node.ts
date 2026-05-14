import type { ProviderRegistryService } from '../../providers/provider-registry.service';
import { AgentAnnotation } from '../state/agent-state';
import { trace } from '../../observability/trace.types';

export function createExecuteLlmNode(registry: ProviderRegistryService) {
  return async (state: typeof AgentAnnotation.State) => {
    const decision = state.routingDecision;
    const prepared = state.preparedContext;
    if (!decision || !prepared) {
      throw new Error('execute_llm: missing routing or prepared context');
    }
    const provider = registry.getProvider(decision.providerKey);
    const llmResponse = await provider.generate(prepared.messages);
    return {
      llmResponse,
      traces: [
        trace(
          'execute_llm',
          `${llmResponse.provider}/${llmResponse.model} ${llmResponse.latencyMs}ms`,
        ),
      ],
    };
  };
}
