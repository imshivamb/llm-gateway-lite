import type {
  ProviderKey,
  ProviderRegistryService,
} from '../../providers/provider-registry.service';
import type { RoutingDecision } from '../../router/routing.types';
import { AgentAnnotation } from '../state/agent-state';
import { trace } from '../../observability/trace.types';

function fallbackProviderKey(current: ProviderKey): ProviderKey {
  if (current === 'openai') {
    return 'gemini-pro';
  }
  if (current === 'gemini-flash') {
    return 'openai';
  }
  return 'openai';
}

export function createRecoveryNode(registry: ProviderRegistryService) {
  return async (state: typeof AgentAnnotation.State) => {
    const decision = state.routingDecision;
    if (!decision) {
      throw new Error('recovery: missing routing decision');
    }
    const nextKey = fallbackProviderKey(decision.providerKey);
    const provider = registry.getProvider(nextKey);
    const routingDecision: RoutingDecision = {
      ...decision,
      providerKey: nextKey,
      logicalProviderId: provider.providerId,
      model: provider.model,
      reasoning: `${decision.reasoning} | recovery_switch=${nextKey}`,
      estimatedLatencyMs: decision.estimatedLatencyMs,
      estimatedCostUsd: decision.estimatedCostUsd,
    };
    return {
      routingDecision,
      retryCount: state.retryCount + 1,
      traces: [trace('recovery', `fallback ${decision.providerKey}->${nextKey}`)],
    };
  };
}
