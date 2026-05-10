import { auditLogs } from '@/db/schemas';
import { Tx } from '@/types/db';

const MAX_PAYLOAD_SIZE = 64 * 1024;

export interface AuditEvent {
  orgId?: string | null;
  actorId?: string | null;
  event: string;
  entityType: string;
  entityId?: string | null;

  payload: Record<string, unknown>;
}

export async function emitAudit(tx: Tx, event: AuditEvent): Promise<void> {
  if (!tx || typeof tx !== 'object' || !('insert' in tx)) {
    throw Error('Invalid transaction object provided to emitAudit');
  }

  const payloadString = JSON.stringify(event.payload);

  if (payloadString.length > MAX_PAYLOAD_SIZE) {
    console.warn(
      { payloadSize: payloadString.length, maxSize: MAX_PAYLOAD_SIZE },
      'Audit payload exceeds maximum size',
    );
    throw Error('Audit payload too large');
  }

  await tx.insert(auditLogs).values({
    orgId: event.orgId || null,
    actorId: event.actorId || null,
    event: event.event,
    entityType: event.entityType,
    entityId: event.entityId || null,
    payload: event.payload,
  });
}
