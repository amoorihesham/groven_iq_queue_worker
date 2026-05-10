import Redis from 'ioredis';

let redis: Redis | null = null;

export const getRedisConnection = () => {
  if (redis) return redis;

  redis = new Redis(process.env.REDIS_URL!, {
    connectionName: 'worker',
    maxRetriesPerRequest: null,
  });
  return redis;
};

export async function closeConnection(): Promise<void> {
  if (redis) {
    await redis.quit();
    redis = null;
  }
}
