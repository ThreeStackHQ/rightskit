export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db, workspaces, requests } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { createHmac } from 'crypto';

function escapeHtml(str: string): string {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
}

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;
  const [request] = await db.select().from(requests).where(eq(requests.id, params.id)).limit(1);
  if (!request) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, request.workspaceId)).limit(1);
  if (!workspace || workspace.ownerId !== userId) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let webhookResponse: unknown = null;
  let exportUrl: string | null = null;

  if (workspace.webhookUrl) {
    try {
      const payload = {
        requestId: request.id,
        email: request.requesterEmail,
        type: request.type,
        requestedAt: request.createdAt,
        verifiedAt: request.verifiedAt,
      };
      const payloadStr = JSON.stringify(payload);
      const sig = createHmac('sha256', workspace.hmacSecret).update(payloadStr).digest('hex');
      const webhookRes = await fetch(workspace.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-RightsKit-Signature': `sha256=${sig}`,
        },
        body: payloadStr,
      });
      webhookResponse = await webhookRes.json().catch(() => ({ status: webhookRes.status }));
      if ((webhookResponse as Record<string, unknown>)?.exportUrl) {
        exportUrl = (webhookResponse as Record<string, unknown>).exportUrl as string;
      }
    } catch (e) {
      console.error('Webhook call failed:', e);
      webhookResponse = { error: 'Webhook call failed' };
    }
  }

  const now = new Date();
  await db.update(requests).set({
    status: 'fulfilled',
    fulfilledAt: now,
    webhookResponse,
    exportUrl,
  }).where(eq(requests.id, params.id));

  // Send fulfillment email (lazy Resend init)
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY!);
    await resend.emails.send({
      from: 'RightsKit <noreply@rightskit.threestack.io>',
      to: request.requesterEmail,
      subject: `Your data request has been fulfilled — ${workspace.name}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <h2 style="color:#16a34a">Your Data Request Has Been Fulfilled</h2>
          <p>Your <strong>${escapeHtml(request.type)}</strong> data request to <strong>${escapeHtml(workspace.name)}</strong> has been fulfilled.</p>
          ${exportUrl ? `<p><a href="${exportUrl}" style="display:inline-block;background:#16a34a;color:white;padding:12px 24px;border-radius:6px;text-decoration:none">Download Your Data</a></p>` : ''}
          <p style="color:#666;font-size:12px">Request ID: ${request.id}</p>
        </div>
      `,
    });
  } catch (e) { console.error('Fulfillment email failed:', e); }

  return NextResponse.json({ success: true, message: 'Request fulfilled.' });
}
