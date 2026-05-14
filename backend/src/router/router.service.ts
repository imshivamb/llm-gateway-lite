import { Injectable } from '@nestjs/common';
import { RoutingLogsService } from '../database/services/routing-logs.service';
import { ProviderRegistryService } from '../providers/provider-registry.service';
import { TaskClassifierService } from './task-classifier.service';
import type {
  RoutingDecision,
  RoutingMatrixEntry,
  TaskType,
} from './routing.types';

const ROUTING_MATRIX = {
  general_chat: {
    providerKey: 'gemini-flash',
    rationale: 'Default conversational workload; prefer fast/cheap Gemini Flash.',
  },
  fast_response: {
    providerKey: 'gemini-flash',
    rationale: 'User asked for brevity/speed; Flash minimizes latency and cost.',
  },
  architecture_design: {
    providerKey: 'gemini-pro',
    rationale: 'Design/architecture benefit from stronger long-form reasoning (Gemini Pro).',
  },
  long_context: {
    providerKey: 'gemini-pro',
    rationale: 'Long-context prompt shaping benefits from Pro model capacity.',
  },
  code_generation: {
    providerKey: 'gemini-pro',
    rationale: 'Complex codegen favors a stronger primary model (Gemini Pro).',
  },
  debugging: {
    providerKey: 'openai',
    rationale:
      'Debug-heavy prompts route to OpenAI chat (configurable budget model) for toolchain familiarity.',
  },
} satisfies Record<TaskType, RoutingMatrixEntry>;

/** Heuristic UX signals — not measured latencies or invoiced costs. */
const HEURISTIC_PROFILE: Record<
  TaskType,
  { estimatedLatencyMs: number; estimatedCostUsd: number }
> = {
  general_chat: { estimatedLatencyMs: 900, estimatedCostUsd: 0.0002 },
  fast_response: { estimatedLatencyMs: 600, estimatedCostUsd: 0.00015 },
  architecture_design: { estimatedLatencyMs: 3500, estimatedCostUsd: 0.002 },
  long_context: { estimatedLatencyMs: 4500, estimatedCostUsd: 0.003 },
  code_generation: { estimatedLatencyMs: 3200, estimatedCostUsd: 0.0025 },
  debugging: { estimatedLatencyMs: 2800, estimatedCostUsd: 0.004 },
};

@Injectable()
export class RouterService {
  constructor(
    private readonly classifier: TaskClassifierService,
    private readonly registry: ProviderRegistryService,
    private readonly routingLogs: RoutingLogsService,
  ) {}

  async decide(userText: string): Promise<RoutingDecision> {
    const taskType = this.classifier.classify(userText);
    const entry = ROUTING_MATRIX[taskType];
    const profile = HEURISTIC_PROFILE[taskType];
    const provider = this.registry.getProvider(entry.providerKey);
    const reasoning = [
      `task=${taskType}`,
      entry.rationale,
      'metrics=heuristic_latency_cost',
    ].join(' | ');

    const decision: RoutingDecision = {
      taskType,
      providerKey: entry.providerKey,
      logicalProviderId: provider.providerId,
      model: provider.model,
      reasoning,
      estimatedLatencyMs: profile.estimatedLatencyMs,
      estimatedCostUsd: profile.estimatedCostUsd,
    };

    await this.routingLogs.log({
      provider: entry.providerKey,
      model: provider.model,
      reasoning,
      latencyMs: null,
    });

    return decision;
  }
}
