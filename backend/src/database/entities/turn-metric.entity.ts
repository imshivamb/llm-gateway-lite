import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SessionEntity } from './session.entity';

@Entity('turn_metrics')
export class TurnMetricEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'session_id', type: 'uuid', nullable: true })
  sessionId: string | null;

  @ManyToOne(() => SessionEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'session_id' })
  session: SessionEntity | null;

  @Column({ name: 'context_strategy', length: 32 })
  contextStrategy: string;

  @Column({ name: 'provider_key', length: 32 })
  providerKey: string;

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount: number;

  @Column({
    name: 'evaluation_score',
    type: 'decimal',
    precision: 5,
    scale: 4,
    nullable: true,
  })
  evaluationScore: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
