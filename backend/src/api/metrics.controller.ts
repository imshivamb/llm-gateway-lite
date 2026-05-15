import { Controller, Get, Query } from '@nestjs/common';
import type { DashboardPayload } from '../observability/metrics.service';
import { MetricsService } from '../observability/metrics.service';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly metrics: MetricsService) {}

  @Get('dashboard')
  dashboard(@Query('days') days?: string): Promise<DashboardPayload> {
    const window = days ? Number.parseInt(days, 10) : 7;
    const safe = Number.isFinite(window) && window > 0 && window <= 90 ? window : 7;
    return this.metrics.getDashboard(safe);
  }
}
