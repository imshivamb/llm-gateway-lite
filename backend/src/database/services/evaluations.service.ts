import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EvaluationEntity } from '../entities/evaluation.entity';

@Injectable()
export class EvaluationsService {
  constructor(
    @InjectRepository(EvaluationEntity)
    private readonly evaluations: Repository<EvaluationEntity>,
  ) {}

  async create(input: {
    messageId: string;
    coherenceScore: number | null;
    completionScore: number | null;
    syntaxValidityScore: number | null;
    overallScore: number | null;
  }): Promise<EvaluationEntity> {
    const row = this.evaluations.create({
      messageId: input.messageId,
      coherenceScore:
        input.coherenceScore === null || input.coherenceScore === undefined
          ? null
          : String(input.coherenceScore),
      completionScore:
        input.completionScore === null || input.completionScore === undefined
          ? null
          : String(input.completionScore),
      syntaxValidityScore:
        input.syntaxValidityScore === null ||
        input.syntaxValidityScore === undefined
          ? null
          : String(input.syntaxValidityScore),
      overallScore:
        input.overallScore === null || input.overallScore === undefined
          ? null
          : String(input.overallScore),
    });
    return this.evaluations.save(row);
  }
}
