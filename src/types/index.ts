import { EmailVerificationPayload } from '@/queue/notifications/templates/email-verification';
import { InvitationPayload } from '@/queue/notifications/templates/invitations';

export type NotificationTemplate = 'email-verification' | 'invitation';

export type NotificationWorkerData = {
  template: NotificationTemplate;
  to: string;
  data: EmailVerificationPayload | InvitationPayload;
};
