import { Module } from '@nestjs/common';
import { EvaluatorService } from './evaluator.service';
import { SyntaxCheckerService } from './syntax-checker.service';

@Module({
  providers: [SyntaxCheckerService, EvaluatorService],
  exports: [EvaluatorService, SyntaxCheckerService],
})
export class EvaluationModule {}
