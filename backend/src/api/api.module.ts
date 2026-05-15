import { Module } from '@nestjs/common';
import { ContextModule } from '../context/context.module';
import { DatabaseModule } from '../database/database.module';
import { EvaluationModule } from '../evaluation/evaluation.module';
import { LangGraphModule } from '../langgraph/langgraph.module';
import { ObservabilityModule } from '../observability/observability.module';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { HealthController } from './health.controller';
import { MessagesController } from './messages.controller';
import { MetricsController } from './metrics.controller';
import { SessionsController } from './sessions.controller';

@Module({
  imports: [
    LangGraphModule,
    DatabaseModule,
    ContextModule,
    EvaluationModule,
    ObservabilityModule,
  ],
  controllers: [
    HealthController,
    ChatController,
    MetricsController,
    SessionsController,
    MessagesController,
  ],
  providers: [ChatService],
})
export class ApiModule {}
