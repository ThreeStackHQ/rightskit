import { db, subscriptions } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { TIER_LIMITS } from './stripe';

export async function getWorkspaceTier(workspaceId: string): Promise<'free' | 'indie' | 'pro'> {
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.workspaceId, workspaceId)).limit(1);
  return (sub?.plan as 'free' | 'indie' | 'pro') ?? 'free';
}

export async function canSubmitRequest(workspaceId: string): Promise<boolean> {
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.workspaceId, workspaceId)).limit(1);
  if (!sub) return false;
  const plan = sub.plan ?? 'free';
  const limit = TIER_LIMITS[plan] ?? 25;
  const used = parseInt(sub.requestsThisMonth ?? '0', 10);
  return used < limit;
}
