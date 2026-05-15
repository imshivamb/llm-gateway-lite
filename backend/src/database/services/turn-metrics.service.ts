import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TurnMetricEntity } from '../entities/turn-metric.entity';

@Injectable()
export class TurnMetricsService {
  constructor(
    @InjectRepository(TurnMetricEntity)
    private readonly repo: Repository<TurnMetricEntity>,
  ) {}

  async record(input: {
    sessionId: string;
    contextStrategy: string;
    providerKey: string;
    retryCount: number;
    evaluationScore?: number | null;
  }): Promise<void> {
    const row = this.repo.create({
      sessionId: input.sessionId,
      contextStrategy: input.contextStrategy,
      providerKey: input.providerKey,
      retryCount: input.retryCount,
      evaluationScore:
        input.evaluationScore === null || input.evaluationScore === undefined
          ? null
          : String(input.evaluationScore),
    });
    await this.repo.save(row);
  }
}
