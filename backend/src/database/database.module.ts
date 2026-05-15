import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EvaluationEntity } from './entities/evaluation.entity';
import { MessageEntity } from './entities/message.entity';
import { RoutingLogEntity } from './entities/routing-log.entity';
import { SessionEntity } from './entities/session.entity';
import { TurnMetricEntity } from './entities/turn-metric.entity';
import { EvaluationsService } from './services/evaluations.service';
import { MessagesService } from './services/messages.service';
import { RoutingLogsService } from './services/routing-logs.service';
import { SessionsService } from './services/sessions.service';
import { TurnMetricsService } from './services/turn-metrics.service';

const entities = [
  SessionEntity,
  MessageEntity,
  RoutingLogEntity,
  EvaluationEntity,
  TurnMetricEntity,
];

@Module({
  imports: [TypeOrmModule.forFeature(entities)],
  providers: [
    SessionsService,
    MessagesService,
    RoutingLogsService,
    EvaluationsService,
    TurnMetricsService,
  ],
  exports: [
    TypeOrmModule,
    SessionsService,
    MessagesService,
    RoutingLogsService,
    EvaluationsService,
    TurnMetricsService,
  ],
})
export class DatabaseModule {}
