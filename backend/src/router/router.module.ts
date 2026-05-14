import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ProvidersModule } from '../providers/providers.module';
import { RouterService } from './router.service';
import { TaskClassifierService } from './task-classifier.service';

@Module({
  imports: [DatabaseModule, ProvidersModule],
  providers: [TaskClassifierService, RouterService],
  exports: [RouterService, TaskClassifierService],
})
export class RouterModule {}
