import 'reflect-metadata';
import { AppDataSource } from './data-source';
import { MessageEntity } from './entities/message.entity';
import { SessionEntity } from './entities/session.entity';

async function seed(): Promise<void> {
  await AppDataSource.initialize();
  const sessions = AppDataSource.getRepository(SessionEntity);
  const messages = AppDataSource.getRepository(MessageEntity);

  const session = sessions.create({
    title: 'Seed session',
  });
  await sessions.save(session);

  const starter = [
    {
      role: 'user',
      content: 'Outline how we should structure the LLM gateway for long sessions.',
    },
    {
      role: 'assistant',
      content:
        'Use a context manager with FULL → SLIDING → RETRIEVAL thresholds, route providers heuristically, and persist traces for observability.',
    },
  ];

  for (const m of starter) {
    const row = messages.create({
      sessionId: session.id,
      role: m.role,
      content: m.content,
      provider: m.role === 'assistant' ? 'gemini' : null,
    });
    await messages.save(row);
  }

  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
