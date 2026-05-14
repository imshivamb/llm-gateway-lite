import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessageEntity } from '../database/entities/message.entity';
import { SessionEntity } from '../database/entities/session.entity';
import { ContextManagerService } from './context-manager.service';
import { EmbeddingService } from './embedding.service';
import { FullContextStrategy } from './strategies/full.strategy';
import { RetrievalContextStrategy } from './strategies/retrieval.strategy';
import { SlidingContextStrategy } from './strategies/sliding.strategy';
import { SummarizerService } from './summarizer.service';

@Module({
  imports: [TypeOrmModule.forFeature([MessageEntity, SessionEntity])],
  providers: [
    SummarizerService,
    EmbeddingService,
    FullContextStrategy,
    SlidingContextStrategy,
    RetrievalContextStrategy,
    ContextManagerService,
  ],
  exports: [ContextManagerService, EmbeddingService, SummarizerService],
})
export class ContextModule {}
