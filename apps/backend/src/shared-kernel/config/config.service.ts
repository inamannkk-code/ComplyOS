import { Injectable } from '@nestjs/common';
import { configSchema, ConfigSchemaType } from './config.schema';

@Injectable()
export class ConfigService {
  private readonly envConfig: ConfigSchemaType;

  constructor() {
    const parsed = configSchema.safeParse(process.env);
    if (!parsed.success) {
      console.error('❌ Invalid environment configuration:', parsed.error.format());
      throw new Error('Environment configuration validation failed');
    }
    this.envConfig = parsed.data;
  }

  get<K extends keyof ConfigSchemaType>(key: K): ConfigSchemaType[K] {
    return this.envConfig[key];
  }
}
