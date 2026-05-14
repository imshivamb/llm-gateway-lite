import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ContextManagerService } from './context-manager.service';
import { EmbeddingService } from './embedding.service';
import { FullContextStrategy } from './strategies/full.strategy';
import { RetrievalContextStrategy } from './strategies/retrieval.strategy';
import { SlidingContextStrategy } from './strategies/sliding.strategy';
import { SummarizerService } from './summarizer.service';

@Module({
  imports: [DatabaseModule],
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
