import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TurnMetrics1740000000000 implements MigrationInterface {
  name = 'TurnMetrics1740000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS turn_metrics (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        session_id UUID REFERENCES sessions(id) ON DELETE SET NULL,
        context_strategy VARCHAR(32) NOT NULL,
        provider_key VARCHAR(32) NOT NULL,
        retry_count INTEGER NOT NULL DEFAULT 0,
        evaluation_score DECIMAL(5,4),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_turn_metrics_created
      ON turn_metrics(created_at);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS turn_metrics`);
  }
}
