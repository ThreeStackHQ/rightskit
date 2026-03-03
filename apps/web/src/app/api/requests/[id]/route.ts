export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db, workspaces, requests } from '@rightskit/db';
import { eq } from 'drizzle-orm';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;
  const [request] = await db.select().from(requests).where(eq(requests.id, params.id)).limit(1);
  if (!request) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, request.workspaceId)).limit(1);
  if (!workspace || workspace.ownerId !== userId) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ request });
}
