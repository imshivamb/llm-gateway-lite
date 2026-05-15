import { Controller, Get, Post, Body } from '@nestjs/common';
import { SessionsService } from '../database/services/sessions.service';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}

  @Get()
  async list() {
    return this.sessions.listRecent(50);
  }

  @Post()
  async create(@Body() body: { title?: string }) {
    return this.sessions.create(body?.title);
  }
}
