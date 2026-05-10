import { config } from 'dotenv';
import { closeConnection } from './redis/client';
import { createQueue, createWorker } from './queue/bullmq';
import { NotificationWorkerData } from './types';
import { pool } from './db/client';
import { cleanupOtpsJob } from './queue/jobs/clean-otps';
import { expireInvitesJob } from './queue/jobs/expire-invites';
import { cleanupRefreshJob } from './queue/jobs/clean-refresh-tokens';
import { sendNotification } from './queue/notifications/service';

const envFilePath = `.env.${process.env.NODE_ENV}`;

config({ path: envFilePath });

async function main() {
  console.info('Worker starting');

  const notifWorker = createWorker<NotificationWorkerData>('notifications', async (job) => {
    const { template, to, data } = job.data;
    await sendNotification(template, to, data);
  });

  const systemQueue = createQueue('system');
  await systemQueue.add('cleanup-otps', {}, { repeat: { every: 10 * 60 * 1000 } });
  await systemQueue.add('expire-invites', {}, { repeat: { every: 60 * 60 * 1000 } });
  await systemQueue.add('cleanup-refresh', {}, { repeat: { pattern: '0 3 * * *' } });

  const systemWorker = createWorker('system', async (job) => {
    if (job.name === 'cleanup-otps') return cleanupOtpsJob();
    if (job.name === 'expire-invites') return expireInvitesJob();
    if (job.name === 'cleanup-refresh') return cleanupRefreshJob();
  });

  const shutdown = async (signal: string) => {
    console.info({ signal }, 'Worker shutdown signal received');

    try {
      await notifWorker.close();
      await systemWorker.close();
      await systemQueue.close();
      await closeConnection();
      await pool.end();
      process.exit(0);
    } catch (err) {
      console.error({ err }, 'Worker shutdown failed');
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  console.info('Worker ready');
}

main().catch((err) => {
  console.error({ err }, 'Worker fatal error');
  process.exit(1);
});
