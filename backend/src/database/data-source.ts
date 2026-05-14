import 'reflect-metadata';
import { config } from 'dotenv';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { EvaluationEntity } from './entities/evaluation.entity';
import { MessageEntity } from './entities/message.entity';
import { RoutingLogEntity } from './entities/routing-log.entity';
import { SessionEntity } from './entities/session.entity';
import { InitialSchema1739452800000 } from './migrations/1739452800000-initial-schema';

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
  ],
  migrations: [InitialSchema1739452800000],
  synchronize: false,
  logging: process.env.TYPEORM_LOGGING === 'true',
});

export default AppDataSource;
