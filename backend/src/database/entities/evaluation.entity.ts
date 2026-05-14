import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MessageEntity } from './message.entity';

@Entity('evaluations')
export class EvaluationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'message_id', type: 'uuid' })
  messageId: string;

  @ManyToOne(() => MessageEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'message_id' })
  message: MessageEntity;

  @Column({
    name: 'coherence_score',
    type: 'decimal',
    precision: 4,
    scale: 3,
    nullable: true,
  })
  coherenceScore: string | null;

  @Column({
    name: 'completion_score',
    type: 'decimal',
    precision: 4,
    scale: 3,
    nullable: true,
  })
  completionScore: string | null;

  @Column({
    name: 'syntax_validity_score',
    type: 'decimal',
    precision: 4,
    scale: 3,
    nullable: true,
  })
  syntaxValidityScore: string | null;

  @Column({
    name: 'overall_score',
    type: 'decimal',
    precision: 4,
    scale: 3,
    nullable: true,
  })
  overallScore: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
