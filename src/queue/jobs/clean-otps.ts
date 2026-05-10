import { lt } from 'drizzle-orm';

import { emailVerifications } from '@/db/schemas';
import { db } from '@/db/client';
import { emitAudit } from '@/audit/emitter';

export async function cleanupOtpsJob(): Promise<void> {
  db.transaction(async (tx) => {
    const result = await tx
      .delete(emailVerifications)
      .where(lt(emailVerifications.expiresAt, new Date()))
      .returning({ id: emailVerifications.id });

    await emitAudit(tx, {
      event: 'system.cleanup',
      entityType: 'emailVerification',
      entityId: null,
      actorId: null,
      orgId: null,
      payload: { job: 'cleanup-otps', deletedCount: result.length },
    });
  });
}
