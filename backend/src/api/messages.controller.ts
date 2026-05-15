import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { MessagesService } from '../database/services/messages.service';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  async list(@Query('sessionId') sessionId: string) {
    if (!sessionId) {
      throw new BadRequestException('sessionId query required');
    }
    return this.messages.listForSession(sessionId);
  }
}
