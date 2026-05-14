import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

function ensureGoogleProviderEnv(): void {
  const gemini = process.env.GEMINI_API_KEY;
  if (gemini && !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = gemini;
  }
}

async function bootstrap(): Promise<void> {
  ensureGoogleProviderEnv();
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: true,
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
