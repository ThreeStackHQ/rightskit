export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db, workspaces, requests } from '@rightskit/db';
import { eq, and, inArray } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;
  const { searchParams } = req.nextUrl;
  const status = searchParams.get('status');
  const type = searchParams.get('type');
  // Get user's workspaces
  const userWorkspaces = await db.select({ id: workspaces.id }).from(workspaces).where(eq(workspaces.ownerId, userId));
  const workspaceIds = userWorkspaces.map(w => w.id);
  if (workspaceIds.length === 0) return NextResponse.json({ requests: [] });

  const conditions = [inArray(requests.workspaceId, workspaceIds)];
  if (status) conditions.push(eq(requests.status, status as 'pending' | 'verified' | 'fulfilled' | 'rejected' | 'expired'));
  if (type) conditions.push(eq(requests.type, type as 'access' | 'delete' | 'export' | 'correct'));
  const result = await db.select().from(requests).where(and(...conditions));
  return NextResponse.json({ requests: result });
}
