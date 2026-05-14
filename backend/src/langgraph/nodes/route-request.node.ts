import type { RouterService } from '../../router/router.service';
import { AgentAnnotation } from '../state/agent-state';
import { trace } from '../../observability/trace.types';

export function createRouteRequestNode(router: RouterService) {
  return async (state: typeof AgentAnnotation.State) => {
    const routingDecision = await router.decide(state.userMessage);
    return {
      routingDecision,
      traces: [
        trace(
          'route_request',
          `${routingDecision.taskType} -> ${routingDecision.providerKey} (${routingDecision.model})`,
        ),
      ],
    };
  };
}
