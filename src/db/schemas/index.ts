import {
  boolean,
  index,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const onboardingStepEnum = pgEnum('onboarding_step', ['PENDING_ROLES', 'PENDING_INVITES', 'COMPLETE']);

export const invitationStatusEnum = pgEnum('invitation_status', ['PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED']);

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    isVerified: boolean('is_verified').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    emailIdx: uniqueIndex('users_email_idx').on(table.email),
  }),
);

export const emailVerifications = pgTable(
  'email_verifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    otpHash: text('otp_hash').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    lastSentAt: timestamp('last_sent_at').notNull().defaultNow(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: uniqueIndex('email_verifications_user_idx').on(table.userId),
  }),
);

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: uniqueIndex('refresh_tokens_user_idx').on(table.userId),
    tokenHashIdx: uniqueIndex('refresh_tokens_hash_idx').on(table.tokenHash),
  }),
);

export const organizations = pgTable(
  'organizations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    nameLower: text('name_lower').notNull().unique(),
    slug: text('slug').notNull().unique(),
    description: text('description'),
    logoUrl: text('logo_url'),
    quorumThreshold: numeric('quorum_threshold', { precision: 3, scale: 2 }).notNull().default('0.50'),
    onboardingStep: onboardingStepEnum('onboarding_step').notNull().default('PENDING_ROLES'),
    archivedAt: timestamp('archived_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    nameLowerIdx: uniqueIndex('organizations_name_lower_idx').on(table.nameLower),
    slugIdx: uniqueIndex('organizations_slug_idx').on(table.slug),
  }),
);

export const roles = pgTable(
  'roles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orgId: uuid('org_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    isOwner: boolean('is_owner').notNull().default(false),
    permissions: text('permissions').array().notNull().default([]),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    orgIdIdx: index('roles_org_idx').on(table.orgId),
    orgNameUnique: uniqueIndex('roles_org_name_unique').on(table.orgId, table.name),
  }),
);

export const invitations = pgTable(
  'invitations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orgId: uuid('org_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    status: invitationStatusEnum('status').notNull().default('PENDING'),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    tokenHashIdx: uniqueIndex('invitations_token_hash_idx').on(table.tokenHash),
    orgEmailIdx: index('invitations_org_email_idx').on(table.orgId, table.email),
  }),
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orgId: uuid('org_id'),
    actorId: uuid('actor_id'),
    event: text('event').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: uuid('entity_id'),
    payload: jsonb('payload').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    orgCreatedIdx: index('audit_logs_org_created_idx').on(table.orgId, table.createdAt.desc()),
    orgActorIdx: index('audit_logs_org_actor_idx').on(table.orgId, table.actorId),
    orgEventIdx: index('audit_logs_org_event_idx').on(table.orgId, table.event),
    orgEntityIdx: index('audit_logs_org_entity_idx').on(table.orgId, table.entityType, table.entityId),
  }),
);
