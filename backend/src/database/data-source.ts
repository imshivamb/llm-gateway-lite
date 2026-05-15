import 'reflect-metadata';
import { config } from 'dotenv';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { EvaluationEntity } from './entities/evaluation.entity';
import { MessageEntity } from './entities/message.entity';
import { RoutingLogEntity } from './entities/routing-log.entity';
import { SessionEntity } from './entities/session.entity';
import { TurnMetricEntity } from './entities/turn-metric.entity';
import { InitialSchema1739452800000 } from './migrations/1739452800000-initial-schema';
import { TurnMetrics1740000000000 } from './migrations/1740000000000-turn-metrics';

config({ path: join(__dirname, '../../.env') });
config({ path: join(__dirname, '../../../.env') });

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [
    SessionEntity,
    MessageEntity,
    RoutingLogEntity,
    EvaluationEntity,
    TurnMetricEntity,
  ],
  migrations: [InitialSchema1739452800000, TurnMetrics1740000000000],
  synchronize: false,
  logging: process.env.TYPEORM_LOGGING === 'true',
});

export default AppDataSource;
