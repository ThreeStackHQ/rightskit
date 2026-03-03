export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db, workspaces } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { randomBytes, createHash } from 'crypto';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;
  const body = await req.json().catch(() => ({}));
  const workspaceId = (body as Record<string, unknown>).workspaceId as string;
  if (!workspaceId) return NextResponse.json({ error: 'workspaceId required' }, { status: 400 });
  const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1);
  if (!workspace || workspace.ownerId !== userId) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const plainKey = 'rk_live_' + randomBytes(32).toString('hex');
  const keyHash = createHash('sha256').update(plainKey).digest('hex');
  await db.update(workspaces).set({ apiKeyHash: keyHash }).where(eq(workspaces.id, workspaceId));
  return NextResponse.json({ apiKey: plainKey, message: 'Store this key securely — it will not be shown again.' });
}
