import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface DashboardPayload {
  generatedAt: string;
  windowDays: number;
  providerUsage: { provider: string; count: number }[];
  contextStrategies: { strategy: string; count: number }[];
  retries: { withRetry: number; withoutRetry: number; rate: number };
  evaluationAverages: {
    overall: number | null;
    coherence: number | null;
    completion: number | null;
    syntax: number | null;
    samples: number;
  };
  recentEvaluations: {
    id: string;
    overall: number;
    createdAt: string;
  }[];
}

@Injectable()
export class MetricsService {
  constructor(private readonly dataSource: DataSource) {}

  async getDashboard(windowDays = 7): Promise<DashboardPayload> {
    const providerUsage: { provider: string; count: number }[] =
      await this.dataSource.query(
        `
        SELECT provider, COUNT(*)::int AS count
        FROM routing_logs
        WHERE created_at > NOW() - ($1::int * INTERVAL '1 day')
        GROUP BY provider
        ORDER BY count DESC
      `,
        [windowDays],
      );

    const contextStrategies: { strategy: string; count: number }[] =
      await this.dataSource.query(
        `
        SELECT context_strategy AS strategy, COUNT(*)::int AS count
        FROM turn_metrics
        WHERE created_at > NOW() - ($1::int * INTERVAL '1 day')
        GROUP BY context_strategy
        ORDER BY count DESC
      `,
        [windowDays],
      );

    const retryRows: { with_retry: string; total: string }[] =
      await this.dataSource.query(
        `
        SELECT
          COALESCE(SUM(CASE WHEN retry_count > 0 THEN 1 ELSE 0 END), 0)::text AS with_retry,
          COUNT(*)::text AS total
        FROM turn_metrics
        WHERE created_at > NOW() - ($1::int * INTERVAL '1 day')
      `,
        [windowDays],
      );

    const row = retryRows[0] ?? { with_retry: '0', total: '0' };
    const withRetry = Number(row.with_retry) || 0;
    const totalTm = Number(row.total) || 0;
    const rate =
      totalTm === 0 ? 0 : Math.round((withRetry / totalTm) * 1000) / 1000;

    const avgRows: {
      avg_overall: string | null;
      avg_coh: string | null;
      avg_comp: string | null;
      avg_syn: string | null;
      n: string | null;
    }[] = await this.dataSource.query(
      `
      SELECT
        AVG(overall_score)::text AS avg_overall,
        AVG(coherence_score)::text AS avg_coh,
        AVG(completion_score)::text AS avg_comp,
        AVG(syntax_validity_score)::text AS avg_syn,
        COUNT(*)::text AS n
      FROM evaluations
      WHERE created_at > NOW() - ($1::int * INTERVAL '1 day')
    `,
      [windowDays],
    );

    const avg = avgRows[0];
    const samples = avg?.n ? Number(avg.n) : 0;

    const rawRecent: {
      id: string;
      overall: string;
      createdAt: Date;
    }[] = await this.dataSource.query(
      `
      SELECT id::text, overall_score::text AS overall, created_at AS "createdAt"
      FROM evaluations
      WHERE created_at > NOW() - ($1::int * INTERVAL '1 day')
      ORDER BY created_at DESC
      LIMIT 12
    `,
      [windowDays],
    );

    const recentEvaluations = rawRecent.map((r) => ({
      id: r.id,
      overall: Number(r.overall),
      createdAt: new Date(r.createdAt).toISOString(),
    }));

    return {
      generatedAt: new Date().toISOString(),
      windowDays,
      providerUsage,
      contextStrategies,
      retries: {
        withRetry,
        withoutRetry: Math.max(0, totalTm - withRetry),
        rate,
      },
      evaluationAverages: {
        overall: avg?.avg_overall ? Number(avg.avg_overall) : null,
        coherence: avg?.avg_coh ? Number(avg.avg_coh) : null,
        completion: avg?.avg_comp ? Number(avg.avg_comp) : null,
        syntax: avg?.avg_syn ? Number(avg.avg_syn) : null,
        samples,
      },
      recentEvaluations,
    };
  }
}
