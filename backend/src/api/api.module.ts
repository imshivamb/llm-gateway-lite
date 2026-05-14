import { Module } from '@nestjs/common';
import { ContextModule } from '../context/context.module';
import { DatabaseModule } from '../database/database.module';
import { LangGraphModule } from '../langgraph/langgraph.module';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { HealthController } from './health.controller';

@Module({
  imports: [LangGraphModule, DatabaseModule, ContextModule],
  controllers: [HealthController, ChatController],
  providers: [ChatService],
})
export class ApiModule {}
