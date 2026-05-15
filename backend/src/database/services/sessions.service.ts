import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SessionEntity } from '../entities/session.entity';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(SessionEntity)
    private readonly sessions: Repository<SessionEntity>,
  ) {}

  async findById(id: string): Promise<SessionEntity | null> {
    return this.sessions.findOne({ where: { id } });
  }

  async create(title?: string): Promise<SessionEntity> {
    const row = this.sessions.create({ title: title ?? null });
    return this.sessions.save(row);
  }

  async listRecent(limit = 50): Promise<SessionEntity[]> {
    return this.sessions.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
