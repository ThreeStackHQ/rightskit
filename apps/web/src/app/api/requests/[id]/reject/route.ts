export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db, workspaces, requests } from '@rightskit/db';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

function escapeHtml(str: string): string {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
}

const rejectSchema = z.object({ reason: z.string().optional() });

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;
  const [request] = await db.select().from(requests).where(eq(requests.id, params.id)).limit(1);
  if (!request) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, request.workspaceId)).limit(1);
  if (!workspace || workspace.ownerId !== userId) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const { reason } = rejectSchema.parse(body);

  const now = new Date();
  await db.update(requests).set({ status: 'rejected', rejectedAt: now, rejectionReason: reason ?? null }).where(eq(requests.id, params.id));

  // Send rejection email (lazy Resend init)
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY!);
    await resend.emails.send({
      from: 'RightsKit <noreply@rightskit.threestack.io>',
      to: request.requesterEmail,
      subject: `Your data request — ${workspace.name}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <h2 style="color:#dc2626">Data Request Update</h2>
          <p>Your <strong>${escapeHtml(request.type)}</strong> data request to <strong>${escapeHtml(workspace.name)}</strong> could not be fulfilled.</p>
          ${reason ? `<p><strong>Reason:</strong> ${escapeHtml(reason)}</p>` : ''}
          <p style="color:#666;font-size:12px">Request ID: ${request.id}</p>
        </div>
      `,
    });
  } catch (e) { console.error('Rejection email failed:', e); }

  return NextResponse.json({ success: true, message: 'Request rejected.' });
}
