import { emitAudit } from '@/audit/emitter';
import { db } from '@/db/client';
import { refreshTokens } from '@/db/schemas';
import { lt } from 'drizzle-orm';

export async function cleanupRefreshJob(): Promise<void> {
  db.transaction(async (tx) => {
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const result = await tx
      .delete(refreshTokens)
      .where(lt(refreshTokens.expiresAt, cutoff))
      .returning({ id: refreshTokens.id });

    await emitAudit(tx, {
      event: 'system.cleanup',
      entityType: 'refreshToken',
      entityId: null,
      actorId: null,
      orgId: null,
      payload: { job: 'cleanup-refresh', deletedCount: result.length },
    });
  });
}
