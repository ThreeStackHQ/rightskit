export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db, workspaces, subscriptions } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import { nanoid } from 'nanoid';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1),
  siteUrl: z.string().url(),
  webhookUrl: z.string().url().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;
  try {
    const body = await req.json();
    const { name, siteUrl, webhookUrl } = createSchema.parse(body);
    const slug = nanoid(8).toLowerCase();
    const hmacSecret = randomBytes(32).toString('hex');
    const [workspace] = await db.insert(workspaces).values({
      ownerId: userId,
      name,
      slug,
      siteUrl,
      webhookUrl: webhookUrl ?? null,
      hmacSecret,
    }).returning();
    // Create default subscription (free plan)
    await db.insert(subscriptions).values({ workspaceId: workspace.id, plan: 'free' });
    return NextResponse.json({ workspace }, { status: 201 });
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;
  const result = await db.select().from(workspaces).where(eq(workspaces.ownerId, userId));
  return NextResponse.json({ workspaces: result });
}
