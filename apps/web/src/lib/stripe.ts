import Stripe from 'stripe';

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2024-04-10' as Stripe.LatestApiVersion,
    });
  }
  return _stripe;
}

export const PLAN_PRICE_IDS = {
  indie: process.env.STRIPE_INDIE_PRICE_ID ?? '',
  pro: process.env.STRIPE_PRO_PRICE_ID ?? '',
};

export const TIER_LIMITS: Record<string, number> = { free: 25, indie: 999999, pro: 999999 };
