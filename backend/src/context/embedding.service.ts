import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { embed } from 'ai';
import { openai } from '@ai-sdk/openai';
import { DataSource } from 'typeorm';

export interface SimilarMessageRow {
  id: string;
  role: string;
  content: string;
}

@Injectable()
export class EmbeddingService {
  constructor(
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

  private embeddingModel() {
    const id =
      this.config.get<string>('OPENAI_EMBEDDING_MODEL') ??
      'text-embedding-3-small';
    return openai.embedding(id);
  }

  async embedText(text: string): Promise<number[]> {
    const { embedding } = await embed({
      model: this.embeddingModel(),
      value: text,
    });
    return embedding;
  }

  async setMessageEmbedding(messageId: string, vector: number[]): Promise<void> {
    const literal = toVectorLiteral(vector);
    await this.dataSource.query(
      `UPDATE messages SET embedding = $1::vector WHERE id = $2`,
      [literal, messageId],
    );
  }

  async findTopSimilarByVector(
    sessionId: string,
    vector: number[],
    limit: number,
  ): Promise<SimilarMessageRow[]> {
    const literal = toVectorLiteral(vector);
    const rows: SimilarMessageRow[] = await this.dataSource.query(
      `SELECT id, role, content
       FROM messages
       WHERE session_id = $1
         AND embedding IS NOT NULL
       ORDER BY embedding <=> $2::vector ASC
       LIMIT $3`,
      [sessionId, literal, limit],
    );
    return rows;
  }
}

function toVectorLiteral(vector: number[]): string {
  return `[${vector.join(',')}]`;
}
