import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import { ConfigService } from '../config/config.service';

@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly queues: Map<string, Queue> = new Map();

  constructor(private readonly configService: ConfigService) {}

  getQueue(queueName: string): Queue {
    let queue = this.queues.get(queueName);
    if (!queue) {
      const host = this.configService.get('REDIS_HOST');
      const port = this.configService.get('REDIS_PORT');
      queue = new Queue(queueName, {
        connection: {
          host,
          port,
        },
      });
      this.queues.set(queueName, queue);
    }
    return queue;
  }

  async addJob<T = any>(queueName: string, jobName: string, data: T, opts?: any): Promise<void> {
    const queue = this.getQueue(queueName);
    const defaultOpts = {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: 100,
      removeOnFail: 500,
      ...opts,
    };
    await queue.add(jobName, data, defaultOpts);
  }

  async onModuleDestroy() {
    for (const queue of this.queues.values()) {
      await queue.close();
    }
  }
}
