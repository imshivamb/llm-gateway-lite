import { Body, Controller, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ChatService, type ChatRequestBody } from './chat.service';

@Controller()
export class ChatController {
  constructor(private readonly chats: ChatService) {}

  @Post('chat')
  async postChat(@Body() body: ChatRequestBody) {
    return this.chats.runChat(body);
  }

  @Post('chat/stream')
  async streamChat(
    @Body() body: ChatRequestBody,
    @Res({ passthrough: false }) res: Response,
  ): Promise<void> {
    await this.chats.streamChat(body, res);
  }
}
