import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1739452800000 implements MigrationInterface {
  name = 'InitialSchema1739452800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS vector`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
        role VARCHAR(20) NOT NULL,
        content TEXT NOT NULL,
        embedding vector(1536),
        provider VARCHAR(50),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_messages_session_created
      ON messages (session_id, created_at);
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS messages_embedding_ivfflat
      ON messages USING ivfflat (embedding vector_cosine_ops)
      WITH (lists = 1);
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS routing_logs (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        provider VARCHAR(50) NOT NULL,
        model VARCHAR(100) NOT NULL,
        reasoning TEXT,
        latency_ms INTEGER,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS evaluations (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
        coherence_score DECIMAL(4,3),
        completion_score DECIMAL(4,3),
        syntax_validity_score DECIMAL(4,3),
        overall_score DECIMAL(4,3),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS evaluations`);
    await queryRunner.query(`DROP TABLE IF EXISTS routing_logs`);
    await queryRunner.query(`DROP TABLE IF EXISTS messages`);
    await queryRunner.query(`DROP TABLE IF EXISTS sessions`);
  }
}
