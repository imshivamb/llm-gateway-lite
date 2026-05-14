import type { ProviderKey } from '../providers/provider-registry.service';

export type TaskType =
  | 'general_chat'
  | 'architecture_design'
  | 'long_context'
  | 'code_generation'
  | 'debugging'
  | 'fast_response';

export interface RoutingDecision {
  taskType: TaskType;
  /** Registry key passed to ProviderRegistryService.getProvider */
  providerKey: ProviderKey;
  /** Provider id from the LLM abstraction (e.g. google, openai). */
  logicalProviderId: string;
  model: string;
  reasoning: string;
  /** Directional latency guess for ranking/UX (not a measured value). */
  estimatedLatencyMs: number;
  /** Directional relative cost guess for dashboards (USD, heuristic). */
  estimatedCostUsd: number;
}

export interface RoutingMatrixEntry {
  providerKey: ProviderKey;
  rationale: string;
}
