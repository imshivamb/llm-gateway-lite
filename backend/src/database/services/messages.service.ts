import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MessageEntity } from '../entities/message.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(MessageEntity)
    private readonly messages: Repository<MessageEntity>,
  ) {}

  findBySessionOrdered(sessionId: string): Promise<MessageEntity[]> {
    return this.messages.find({
      where: { sessionId },
      order: { createdAt: 'ASC' },
    });
  }

  listForSession(sessionId: string, limit = 200): Promise<MessageEntity[]> {
    return this.messages.find({
      where: { sessionId },
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  async createMessage(input: {
    sessionId: string;
    role: string;
    content: string;
    provider?: string | null;
  }): Promise<MessageEntity> {
    const row = this.messages.create({
      sessionId: input.sessionId,
      role: input.role,
      content: input.content,
      provider: input.provider ?? null,
    });
    return this.messages.save(row);
  }
}
