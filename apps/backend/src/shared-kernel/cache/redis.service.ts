import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import { ConfigService } from '../config/config.service';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClientType;
  private fallbackStore: Map<string, string> = new Map();
  private isConnected = false;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get('REDIS_HOST');
    const port = this.configService.get('REDIS_PORT');
    this.client = createClient({
      url: `redis://${host}:${port}`,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 2) {
            return false; // Stop retrying and return error
          }
          return 500; // retry after 500ms
        },
      },
    });
  }

  async onModuleInit() {
    this.client.on('error', (err) => {
      console.warn('Redis error caught: ', err.message);
    });
    try {
      await this.client.connect();
      this.isConnected = true;
    } catch (err: any) {
      console.warn('Could not connect to Redis, running cache in-memory fallback:', err.message);
    }
  }

  async onModuleDestroy() {
    if (this.isConnected) {
      try {
        await this.client.disconnect();
      } catch {}
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.isConnected) {
      return this.fallbackStore.get(key) || null;
    }
    try {
      return await this.client.get(key);
    } catch {
      return this.fallbackStore.get(key) || null;
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (!this.isConnected) {
      this.fallbackStore.set(key, value);
      return;
    }
    try {
      if (ttlSeconds) {
        await this.client.setEx(key, ttlSeconds, value);
      } else {
        await this.client.set(key, value);
      }
    } catch {
      this.fallbackStore.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    this.fallbackStore.delete(key);
    if (!this.isConnected) return;
    try {
      await this.client.del(key);
    } catch {}
  }
}
