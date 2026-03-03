export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getStripe, PLAN_PRICE_IDS } from '@/lib/stripe';
import { db, workspaces } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const checkoutSchema = z.object({
  plan: z.enum(['indie', 'pro']),
  workspaceId: z.string(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;
  const body = await req.json();
  const { plan, workspaceId } = checkoutSchema.parse(body);
  const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1);
  if (!workspace || workspace.ownerId !== userId) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const priceId = PLAN_PRICE_IDS[plan];
  if (!priceId) return NextResponse.json({ error: 'Price not configured' }, { status: 400 });
  const stripe = getStripe();
  const checkoutSession = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXTAUTH_URL}/dashboard?upgraded=1`,
    cancel_url: `${process.env.NEXTAUTH_URL}/dashboard/billing`,
    metadata: { workspaceId, userId },
    customer_email: session.user.email!,
  });
  return NextResponse.json({ url: checkoutSession.url });
}
