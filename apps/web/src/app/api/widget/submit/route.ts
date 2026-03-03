export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { createHash, randomBytes } from 'crypto';
import { db, workspaces, requests } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { corsHeaders, optionsResponse, withCors } from '@/lib/cors';
import { canSubmitRequest } from '@/lib/tier';
import { z } from 'zod';

function escapeHtml(str: string): string {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
}

// In-memory rate limiter
const rateMap = new Map<string, number[]>();
function isRateLimited(email: string): boolean {
  const now = Date.now();
  const window = 24 * 60 * 60 * 1000;
  const times = (rateMap.get(email) ?? []).filter(t => now - t < window);
  if (times.length >= 5) return true;
  rateMap.set(email, [...times, now]);
  return false;
}

const submitSchema = z.object({
  apiKey: z.string().startsWith('rk_live_'),
  email: z.string().email(),
  type: z.enum(['access', 'delete', 'export', 'correct']),
});

export async function OPTIONS() { return optionsResponse(); }

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { apiKey, email, type } = submitSchema.parse(body);
    const keyHash = createHash('sha256').update(apiKey).digest('hex');
    const [workspace] = await db.select().from(workspaces).where(eq(workspaces.apiKeyHash, keyHash)).limit(1);
    if (!workspace) return withCors(NextResponse.json({ error: 'Invalid API key' }, { status: 401 }));
    const allowed = await canSubmitRequest(workspace.id);
    if (!allowed) {
      return withCors(NextResponse.json({ error: 'Request limit reached for this workspace.' }, { status: 429 }));
    }
    if (isRateLimited(email + ':' + workspace.id)) {
      return withCors(NextResponse.json({ error: 'Rate limit exceeded. Max 5 requests per 24 hours.' }, { status: 429 }));
    }
    const verificationToken = randomBytes(16).toString('hex');
    await db.insert(requests).values({
      workspaceId: workspace.id,
      requesterEmail: email,
      type,
      status: 'pending',
      verificationToken,
    });
    // Send verification email (lazy Resend init)
    try {
      const { Resend } = await import('resend');
      const resend = new Resend(process.env.RESEND_API_KEY!);
      const verifyUrl = `${process.env.NEXTAUTH_URL}/api/widget/verify?token=${verificationToken}`;
      await resend.emails.send({
        from: 'RightsKit <noreply@rightskit.threestack.io>',
        to: email,
        subject: 'Verify your data request',
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
            <h2 style="color:#16a34a">Verify Your Data Request</h2>
            <p>You submitted a <strong>${escapeHtml(type)}</strong> data request to ${escapeHtml(workspace.name)}.</p>
            <p>Your verification code is: <strong style="font-size:24px;letter-spacing:4px">${verificationToken}</strong></p>
            <p>Or click the link below to verify:</p>
            <a href="${verifyUrl}" style="display:inline-block;background:#16a34a;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;margin:16px 0">Verify My Request</a>
            <p style="color:#666;font-size:12px">This request was submitted from ${escapeHtml(workspace.siteUrl)}. If you did not make this request, ignore this email.</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error('Failed to send verification email:', emailErr);
    }
    return withCors(NextResponse.json({ success: true, message: 'Check your email to verify your request.' }));
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return withCors(NextResponse.json({ error: 'Invalid input' }, { status: 400 }));
    console.error('Submit error:', e);
    return withCors(NextResponse.json({ error: 'Internal server error' }, { status: 500 }));
  }
}
