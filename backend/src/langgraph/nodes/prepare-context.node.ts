import type { ContextManagerService } from '../../context/context-manager.service';
import { AgentAnnotation } from '../state/agent-state';
import { trace } from '../../observability/trace.types';

export function createPrepareContextNode(contextManager: ContextManagerService) {
  return async (state: typeof AgentAnnotation.State) => {
    const preparedContext = await contextManager.prepareContext(
      state.sessionId,
      { role: 'user', content: state.userMessage },
      { maxTokens: state.modelMaxTokens },
    );
    return {
      preparedContext,
      traces: [
        trace(
          'prepare_context',
          `strategy=${preparedContext.strategy} usage=${preparedContext.tokenUsagePercent.toFixed(1)}% ratio=${preparedContext.compressionRatio}`,
        ),
      ],
    };
  };
}
