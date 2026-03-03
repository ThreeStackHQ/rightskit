export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, workspaces, optOuts } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { optionsResponse, withCors } from '@/lib/cors';
import { checkRateLimit } from '@/lib/rate-limit';
import { z } from 'zod';

const optOutSchema = z.object({
  workspaceSlug: z.string(),
  email: z.string().email(),
  type: z.string(),
});

export async function OPTIONS() { return optionsResponse(); }

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { workspaceSlug, email } = optOutSchema.parse(body);

    const [workspace] = await db.select().from(workspaces).where(eq(workspaces.slug, workspaceSlug)).limit(1);
    if (!workspace) {
      return withCors(NextResponse.json({ error: 'Workspace not found' }, { status: 404 }));
    }

    const rl = checkRateLimit('opt-out:' + email + ':' + workspace.id);
    if (!rl.allowed) {
      return withCors(NextResponse.json({ error: 'Too many requests' }, { status: 429 }));
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;

    await db.insert(optOuts).values({
      workspaceId: workspace.id,
      email,
      ip,
    });

    return withCors(NextResponse.json({ success: true }));
  } catch (e: unknown) {
    if (e instanceof z.ZodError) {
      return withCors(NextResponse.json({ error: 'Invalid input' }, { status: 400 }));
    }
    console.error('Opt-out error:', e);
    return withCors(NextResponse.json({ error: 'Internal server error' }, { status: 500 }));
  }
}
