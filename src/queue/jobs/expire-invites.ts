import { emitAudit } from '@/audit/emitter';
import { db } from '@/db/client';
import { invitations } from '@/db/schemas';
import { and, eq, lt } from 'drizzle-orm';

export async function expireInvitesJob(): Promise<void> {
  db.transaction(async (tx) => {
    const result = await tx
      .update(invitations)
      .set({ status: 'EXPIRED' })
      .where(and(eq(invitations.status, 'PENDING'), lt(invitations.expiresAt, new Date())))
      .returning({ id: invitations.id });

    await emitAudit(tx, {
      event: 'system.cleanup',
      entityType: 'invitation',
      entityId: null,
      actorId: null,
      orgId: null,
      payload: { job: 'expire-invites', expiredCount: result.length },
    });
  });
}
