import { Injectable, NotFoundException } from '@nestjs/common';
import type { Response } from 'express';
import { ContextManagerService } from '../context/context-manager.service';
import { EmbeddingService } from '../context/embedding.service';
import { EvaluationsService } from '../database/services/evaluations.service';
import { MessagesService } from '../database/services/messages.service';
import { SessionsService } from '../database/services/sessions.service';
import { TurnMetricsService } from '../database/services/turn-metrics.service';
import { EvaluatorService } from '../evaluation/evaluator.service';
import type { EvaluationResult } from '../evaluation/evaluation.types';
import { AgentGraphService } from '../langgraph/agent-graph.service';
import type { AgentState } from '../langgraph/state/agent-state';
import { ProviderRegistryService } from '../providers/provider-registry.service';
import { RouterService } from '../router/router.service';

export interface ChatRequestBody {
  sessionId: string;
  message: string;
  maxTokens?: number;
}

export interface ChatResponseBody {
  reply: string;
  sessionId: string;
  routing: AgentState['routingDecision'];
  context: {
    strategy: string;
    tokenUsagePercent: number;
    compressionRatio: number;
  };
  evaluation: AgentState['evaluationResult'];
  traces: AgentState['traces'];
  retryCount: number;
  messageId: string;
}

@Injectable()
export class ChatService {
  constructor(
    private readonly sessions: SessionsService,
    private readonly messages: MessagesService,
    private readonly agentGraph: AgentGraphService,
    private readonly embeddings: EmbeddingService,
    private readonly contextManager: ContextManagerService,
    private readonly router: RouterService,
    private readonly registry: ProviderRegistryService,
    private readonly evaluations: EvaluationsService,
    private readonly evaluator: EvaluatorService,
    private readonly turnMetrics: TurnMetricsService,
  ) {}

  async runChat(body: ChatRequestBody): Promise<ChatResponseBody> {
    const session = await this.sessions.findById(body.sessionId);
    if (!session) {
      throw new NotFoundException(`Session ${body.sessionId} not found`);
    }

    await this.messages.createMessage({
      sessionId: body.sessionId,
      role: 'user',
      content: body.message,
    });

    const state = await this.agentGraph.invoke({
      sessionId: body.sessionId,
      userMessage: body.message,
      modelMaxTokens: body.maxTokens ?? 8192,
    });

    const reply = state.llmResponse?.content;
    if (!reply) {
      throw new Error('Chat completed without assistant content');
    }

    const row = await this.messages.createMessage({
      sessionId: body.sessionId,
      role: 'assistant',
      content: reply,
      provider: state.llmResponse?.provider ?? null,
    });

    await this.persistAssistantEmbedding(row.id, reply);
    await this.persistEvaluationIfSampled(row.id, state.evaluationResult);

    const prepared = state.preparedContext;
    await this.recordTurnMetric({
      sessionId: body.sessionId,
      contextStrategy: prepared?.strategy ?? 'unknown',
      providerKey: state.routingDecision?.providerKey ?? 'unknown',
      retryCount: state.retryCount,
      evaluation: state.evaluationResult ?? null,
    });

    return {
      reply,
      sessionId: body.sessionId,
      routing: state.routingDecision,
      context: {
        strategy: prepared?.strategy ?? 'unknown',
        tokenUsagePercent: prepared?.tokenUsagePercent ?? 0,
        compressionRatio: prepared?.compressionRatio ?? 1,
      },
      evaluation: state.evaluationResult,
      traces: state.traces,
      retryCount: state.retryCount,
      messageId: row.id,
    };
  }

  /**
   * Streaming path: same context + routing as the graph preparatory steps,
   * then token stream from the selected provider (does not re-run evaluation/recovery).
   */
  async streamChat(body: ChatRequestBody, res: Response): Promise<void> {
    const session = await this.sessions.findById(body.sessionId);
    if (!session) {
      throw new NotFoundException(`Session ${body.sessionId} not found`);
    }

    await this.messages.createMessage({
      sessionId: body.sessionId,
      role: 'user',
      content: body.message,
    });

    const maxTokens = body.maxTokens ?? 8192;
    const prepared = await this.contextManager.prepareContext(
      body.sessionId,
      { role: 'user', content: body.message },
      { maxTokens },
    );
    const routing = await this.router.decide(body.message);
    const provider = this.registry.getProvider(routing.providerKey);

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const metaPayload = JSON.stringify({
      strategy: prepared.strategy,
      providerKey: routing.providerKey,
      model: routing.model,
      tokenUsagePercent: prepared.tokenUsagePercent,
      compressionRatio: prepared.compressionRatio,
    });
    res.write(`event: meta\ndata: ${metaPayload}\n\n`);

    let full = '';
    try {
      for await (const chunk of provider.stream(prepared.messages)) {
        full += chunk;
        res.write(`event: token\ndata: ${JSON.stringify({ t: chunk })}\n\n`);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'stream_failed';
      res.write(`event: error\ndata: ${JSON.stringify({ message })}\n\n`);
      res.end();
      return;
    }

    const row = await this.messages.createMessage({
      sessionId: body.sessionId,
      role: 'assistant',
      content: full,
      provider: provider.providerId,
    });
    await this.persistAssistantEmbedding(row.id, full);

    const observabilityEval = await this.evaluator.evaluate({
      userMessage: body.message,
      assistantText: full,
    });
    await this.persistEvaluationIfSampled(row.id, observabilityEval);

    await this.recordTurnMetric({
      sessionId: body.sessionId,
      contextStrategy: prepared.strategy,
      providerKey: routing.providerKey,
      retryCount: 0,
      evaluation: observabilityEval,
    });

    res.write(
      `event: done\ndata: ${JSON.stringify({ messageId: row.id })}\n\n`,
    );
    res.end();
  }

  private async persistAssistantEmbedding(
    messageId: string,
    text: string,
  ): Promise<void> {
    try {
      const vector = await this.embeddings.embedText(text);
      await this.embeddings.setMessageEmbedding(messageId, vector);
    } catch {
      /* embedding failures should not fail chat */
    }
  }

  private async recordTurnMetric(input: {
    sessionId: string;
    contextStrategy: string;
    providerKey: string;
    retryCount: number;
    evaluation: EvaluationResult | null;
  }): Promise<void> {
    try {
      await this.turnMetrics.record({
        sessionId: input.sessionId,
        contextStrategy: input.contextStrategy,
        providerKey: input.providerKey,
        retryCount: input.retryCount,
        evaluationScore:
          input.evaluation?.sampled === true
            ? input.evaluation.overallScore
            : null,
      });
    } catch {
      /* non-fatal */
    }
  }

  private async persistEvaluationIfSampled(
    messageId: string,
    result: EvaluationResult | null | undefined,
  ): Promise<void> {
    if (!result?.sampled) {
      return;
    }
    try {
      await this.evaluations.create({
        messageId,
        coherenceScore: result.coherence,
        completionScore: result.completion,
        syntaxValidityScore: result.syntaxValidity,
        overallScore: result.overallScore,
      });
    } catch {
      /* persistence failures should not fail chat */
    }
  }
}
