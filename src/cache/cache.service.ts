import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
@Injectable()
export class CacheService implements OnModuleDestroy {
  private clients: { [name: string]: Redis } = {};

  constructor(private configService: ConfigService) {
    this.initializeClient(
      this.configService.get<string>('dragonflyClient'),
      this.configService.get<string>('DRAGONFLY_URL'),
    );
    this.initializeClient(
      this.configService.get<string>('dragonflyPubClient'),
      this.configService.get<string>('DRAGONFLY_URL'),
    );
  }

  private initializeClient(clientName: string, url: string) {
    try {
      const client = new Redis(url);
      client.on('error', (err) => {
        this.shutdownServer(
          `Cache client ${clientName} URL:${url} encountered    message: ${err}`,
        );
      });
      this.clients[clientName] = client;
    } catch (err) {
      this.shutdownServer(
        `Failed to initialize Cache client ${clientName} URL:${url}   message:  ${err}`,
      );
    }
  }

  private shutdownServer(message?: string) {
    console.error(`Shutting down server due  error... ${message}`);
    process.exit(1); // Ensure graceful shutdown
  }

  async get(client: string, key: string): Promise<string | null> {
    const redis = this.getClient(client);
    return redis ? await redis.get(key) : null;
  }

  async set(
    client: string,
    key: string,
    seconds: number,
    value: string,
  ): Promise<string | null> {
    const redis = this.getClient(client);
    return redis ? await redis.setex(key, seconds, value) : null;
  }

  async del(client: string, key: string): Promise<number> {
    const redis = this.getClient(client);
    return redis ? await redis.del(key) : 0;
  }

  async publish(
    client: string,
    channel: string,
    message: string,
  ): Promise<void> {
    const redis = this.getClient(client);
    if (redis) await redis.publish(channel, message);
  }

  async subscribe(
    client: string,
    channel: string,
    handler: (message: string) => void,
  ): Promise<void> {
    const redis = this.getClient(client);
    if (redis) {
      await redis.subscribe(channel);
      redis.on('message', (subChannel, message) => {
        if (subChannel === channel) {
          handler(message);
        }
      });
    }
  }

  async ldel(client: string, key: string): Promise<void> {
    const redis = this.getClient(client);
    if (redis) await redis.del(key);
  }

  private getClient(clientName: string): Redis {
    return this.clients[clientName];
  }

  async hset(
    client: string,
    key: string,
    field: string,
    value: string,
  ): Promise<void> {
    const redis = this.getClient(client);
    if (redis) await redis.hset(key, field, value);
  }

  async hGet(
    client: string,
    key: string,
    field: string,
  ): Promise<string | null> {
    const redis = this.getClient(client);
    return redis ? await redis.hget(key, field) : null;
  }

  async hDel(client: string, key: string, field: string): Promise<boolean> {
    const redis = this.getClient(client);
    if (redis) {
      const result = await redis.hdel(key, field);
      return result > 0; // hdel returns the number of fields removed, if any
    }
    return false;
  }

  async onModuleDestroy() {
    for (const client of Object.values(this.clients)) {
      await client.quit();
    }
  }

  pipeline(clientName: string) {
    const client = this.getClient(clientName);
    if (!client) throw new Error(`Cache client ${clientName} not found`);
    return client.pipeline();
  }

  async executePipeline(pipeline) {
    try {
      const results = await pipeline.exec();
      return results;
    } catch (err) {
      console.error('Error executing pipeline:', err);
    }
  }

  async hkeys(client,key)
  {
    const redis = this.getClient(client);
    if (redis) {
      return await redis.hkeys(key);
    }
    return [];
  }
}
