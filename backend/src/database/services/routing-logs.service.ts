import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoutingLogEntity } from '../entities/routing-log.entity';

@Injectable()
export class RoutingLogsService {
  constructor(
    @InjectRepository(RoutingLogEntity)
    private readonly logs: Repository<RoutingLogEntity>,
  ) {}

  async log(input: {
    provider: string;
    model: string;
    reasoning: string | null;
    latencyMs: number | null;
  }): Promise<RoutingLogEntity> {
    const row = this.logs.create({
      provider: input.provider,
      model: input.model,
      reasoning: input.reasoning,
      latencyMs: input.latencyMs,
    });
    return this.logs.save(row);
  }
}
