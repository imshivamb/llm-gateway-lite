import {
  BadRequestException,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GeminiProvider } from './gemini.provider';
import { OpenAiProvider } from './openai.provider';
import type { LLMProvider } from './provider.interface';

export const PROVIDER_KEYS = [
  'gemini-flash',
  'gemini-pro',
  'openai',
] as const;

export type ProviderKey = (typeof PROVIDER_KEYS)[number];

@Injectable()
export class ProviderRegistryService implements OnModuleInit {
  private readonly logger = new Logger(ProviderRegistryService.name);
  private readonly providers = new Map<string, LLMProvider>();

  constructor(private readonly config: ConfigService) {}

  onModuleInit(): void {
    const flashModel =
      this.config.get<string>('GEMINI_FLASH_MODEL') ??
      'gemini-2.5-flash';
    const proModel =
      this.config.get<string>('GEMINI_PRO_MODEL') ?? 'gemini-2.5-pro';

    this.register(
      'gemini-flash',
      new GeminiProvider(this.config, flashModel),
    );
    this.register('gemini-pro', new GeminiProvider(this.config, proModel));
    this.register('openai', new OpenAiProvider(this.config));

    this.logger.log(
      `Providers ready (keys: ${Array.from(this.providers.keys()).join(', ')}).`,
    );
  }

  getProvider(name: string): LLMProvider {
    const provider = this.providers.get(name);
    if (!provider) {
      throw new BadRequestException(
        `Unknown provider "${name}". Expected one of: ${Array.from(
          this.providers.keys(),
        ).join(', ')}`,
      );
    }
    return provider;
  }

  listProviderKeys(): string[] {
    return Array.from(this.providers.keys());
  }

  private register(key: string, provider: LLMProvider): void {
    this.providers.set(key, provider);
  }
}
