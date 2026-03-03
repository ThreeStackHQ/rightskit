export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, requests } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { optionsResponse, withCors } from '@/lib/cors';
import { checkRateLimit } from '@/lib/rate-limit';

export async function OPTIONS() { return optionsResponse(); }

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const rl = checkRateLimit('verify:' + ip);
  if (!rl.allowed) {
    return withCors(NextResponse.json({ error: 'Too many requests' }, { status: 429 }));
  }

  const token = req.nextUrl.searchParams.get('token');
  if (!token) return withCors(NextResponse.json({ error: 'Token required' }, { status: 400 }));

  const [request] = await db.select().from(requests).where(eq(requests.verificationToken, token)).limit(1);
  if (!request) {
    return new NextResponse(
      `<html><body style="font-family:sans-serif;text-align:center;padding:40px"><h2 style="color:#dc2626">Invalid or expired token</h2></body></html>`,
      { status: 404, headers: { 'Content-Type': 'text/html' } },
    );
  }
  if (request.verifiedAt) {
    return new NextResponse(
      `<html><body style="font-family:sans-serif;text-align:center;padding:40px"><h2 style="color:#16a34a">Already Verified</h2><p>Your request was already verified.</p></body></html>`,
      { headers: { 'Content-Type': 'text/html' } },
    );
  }

  const now = new Date();
  const deadline = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  await db.update(requests).set({ verifiedAt: now, deadlineAt: deadline, status: 'verified' }).where(eq(requests.id, request.id));

  return new NextResponse(
    `<html><body style="font-family:sans-serif;text-align:center;padding:40px;max-width:600px;margin:0 auto"><h2 style="color:#16a34a">Request Verified!</h2><p>Your data request has been verified. The company has 30 days to respond.</p><p style="color:#666;font-size:14px">You will receive an email when your request is fulfilled.</p></body></html>`,
    { headers: { 'Content-Type': 'text/html' } },
  );
}
