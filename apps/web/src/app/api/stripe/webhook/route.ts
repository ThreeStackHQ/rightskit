export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { db, subscriptions } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import type Stripe from 'stripe';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated') {
    const sub = event.data.object as Stripe.Subscription;
    const workspaceId = sub.metadata?.workspaceId;
    if (workspaceId) {
      const priceId = sub.items.data[0]?.price.id;
      let plan: 'free' | 'indie' | 'pro' = 'free';
      if (priceId === process.env.STRIPE_INDIE_PRICE_ID) plan = 'indie';
      else if (priceId === process.env.STRIPE_PRO_PRICE_ID) plan = 'pro';
      await db.update(subscriptions).set({
        plan,
        stripeCustomerId: sub.customer as string,
        stripeSubscriptionId: sub.id,
        updatedAt: new Date(),
      }).where(eq(subscriptions.workspaceId, workspaceId));
    }
  } else if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object as Stripe.Subscription;
    const workspaceId = sub.metadata?.workspaceId;
    if (workspaceId) {
      await db.update(subscriptions).set({ plan: 'free', stripeSubscriptionId: null, updatedAt: new Date() }).where(eq(subscriptions.workspaceId, workspaceId));
    }
  } else if (event.type === 'invoice.payment_failed') {
    const invoice = event.data.object as Stripe.Invoice;
    console.error('Payment failed for customer:', invoice.customer);
  }

  return NextResponse.json({ received: true });
}
