import { getRedisConnection } from '@/redis/client';
import { Queue, Worker, type Processor } from 'bullmq';

export function createQueue(name: string): Queue {
  return new Queue(name, { connection: getRedisConnection() });
}

export function createWorker<T>(name: string, processor: Processor<T>): Worker<T> {
  return new Worker(name, processor, {
    connection: getRedisConnection(),
    concurrency: 5,
  });
}
