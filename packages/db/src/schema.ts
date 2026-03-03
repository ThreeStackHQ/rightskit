import { pgTable, text, timestamp, jsonb, pgEnum } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';

export const requestTypeEnum = pgEnum('request_type', ['access', 'delete', 'export', 'correct']);
export const requestStatusEnum = pgEnum('request_status', ['pending', 'verified', 'fulfilled', 'rejected', 'expired']);
export const planEnum = pgEnum('plan', ['free', 'indie', 'pro']);

export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: timestamp('email_verified', { mode: 'date' }),
  image: text('image'),
  passwordHash: text('password_hash'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

export const accounts = pgTable('accounts', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('provider_account_id').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: text('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
});

export const sessions = pgTable('sessions', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  sessionToken: text('session_token').notNull().unique(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

export const verificationTokens = pgTable('verification_tokens', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull().unique(),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

export const workspaces = pgTable('workspaces', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  ownerId: text('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  siteUrl: text('site_url').notNull(),
  webhookUrl: text('webhook_url'),
  hmacSecret: text('hmac_secret').notNull(),
  apiKeyHash: text('api_key_hash'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

export const requests = pgTable('requests', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  workspaceId: text('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  requesterEmail: text('requester_email').notNull(),
  type: requestTypeEnum('type').notNull(),
  status: requestStatusEnum('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  deadlineAt: timestamp('deadline_at', { mode: 'date' }),
  fulfilledAt: timestamp('fulfilled_at', { mode: 'date' }),
  verificationToken: text('verification_token'),
  verifiedAt: timestamp('verified_at', { mode: 'date' }),
  webhookResponse: jsonb('webhook_response'),
  exportUrl: text('export_url'),
  rejectedAt: timestamp('rejected_at', { mode: 'date' }),
  rejectionReason: text('rejection_reason'),
});

export const optOuts = pgTable('opt_outs', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  workspaceId: text('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  optedOutAt: timestamp('opted_out_at', { mode: 'date' }).defaultNow().notNull(),
  ip: text('ip'),
});

export const subscriptions = pgTable('subscriptions', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  workspaceId: text('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }).unique(),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  plan: planEnum('plan').notNull().default('free'),
  requestsThisMonth: text('requests_this_month').notNull().default('0'),
  periodStart: timestamp('period_start', { mode: 'date' }),
  updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
});
