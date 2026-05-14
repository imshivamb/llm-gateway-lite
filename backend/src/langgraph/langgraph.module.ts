import { Module } from '@nestjs/common';
import { ContextModule } from '../context/context.module';
import { EvaluationModule } from '../evaluation/evaluation.module';
import { ProvidersModule } from '../providers/providers.module';
import { RouterModule } from '../router/router.module';
import { AgentGraphService } from './agent-graph.service';

@Module({
  imports: [
    ContextModule,
    RouterModule,
    ProvidersModule,
    EvaluationModule,
  ],
  providers: [AgentGraphService],
  exports: [AgentGraphService],
})
export class LangGraphModule {}
