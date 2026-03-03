export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, requests, workspaces, users } from '@rightskit/db';
import { and, lt, gte, eq, notInArray } from 'drizzle-orm';

function escapeHtml(str: string): string {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
}

export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const fulfilledStatuses = ['fulfilled', 'rejected', 'expired'] as const;

  // Upcoming deadlines (due within 7 days)
  const upcoming = await db.select({
    id: requests.id,
    requesterEmail: requests.requesterEmail,
    type: requests.type,
    deadlineAt: requests.deadlineAt,
    workspaceId: requests.workspaceId,
  }).from(requests).where(
    and(
      lt(requests.deadlineAt, sevenDaysFromNow),
      gte(requests.deadlineAt, now),
      notInArray(requests.status, [...fulfilledStatuses]),
    ),
  );

  // Overdue requests
  const overdue = await db.select({
    id: requests.id,
    requesterEmail: requests.requesterEmail,
    type: requests.type,
    deadlineAt: requests.deadlineAt,
    workspaceId: requests.workspaceId,
  }).from(requests).where(
    and(
      lt(requests.deadlineAt, now),
      notInArray(requests.status, [...fulfilledStatuses]),
    ),
  );

  // Group by workspace
  const workspaceMap = new Map<string, { upcoming: typeof upcoming; overdue: typeof overdue }>();
  for (const r of upcoming) {
    if (!workspaceMap.has(r.workspaceId)) workspaceMap.set(r.workspaceId, { upcoming: [], overdue: [] });
    workspaceMap.get(r.workspaceId)!.upcoming.push(r);
  }
  for (const r of overdue) {
    if (!workspaceMap.has(r.workspaceId)) workspaceMap.set(r.workspaceId, { upcoming: [], overdue: [] });
    workspaceMap.get(r.workspaceId)!.overdue.push(r);
  }

  let sent = 0;
  for (const [workspaceId, data] of workspaceMap) {
    const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1);
    if (!workspace) continue;
    const [owner] = await db.select().from(users).where(eq(users.id, workspace.ownerId)).limit(1);
    if (!owner?.email) continue;

    const upcomingRows = data.upcoming.map(r => {
      const daysLeft = r.deadlineAt ? Math.ceil((r.deadlineAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      return `<tr><td>${escapeHtml(r.type)}</td><td>${escapeHtml(r.requesterEmail)}</td><td style="color:#d97706">${daysLeft} days left</td></tr>`;
    }).join('');

    const overdueRows = data.overdue.map(r =>
      `<tr><td>${escapeHtml(r.type)}</td><td>${escapeHtml(r.requesterEmail)}</td><td style="color:#dc2626">OVERDUE</td></tr>`,
    ).join('');

    if (!upcomingRows && !overdueRows) continue;

    try {
      const { Resend } = await import('resend');
      const resend = new Resend(process.env.RESEND_API_KEY!);
      await resend.emails.send({
        from: 'RightsKit <noreply@rightskit.threestack.io>',
        to: owner.email,
        subject: `[RightsKit] Data request deadline alert — ${escapeHtml(workspace.name)}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
            <h2 style="color:#16a34a">Data Request Deadline Alert</h2>
            <p>Hi, here is a summary of pending data requests for <strong>${escapeHtml(workspace.name)}</strong>:</p>
            ${overdueRows ? `
              <h3 style="color:#dc2626">Overdue Requests</h3>
              <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
                <tr style="background:#fef2f2"><th style="text-align:left;padding:8px">Type</th><th style="text-align:left;padding:8px">Email</th><th style="text-align:left;padding:8px">Status</th></tr>
                ${overdueRows}
              </table>
            ` : ''}
            ${upcomingRows ? `
              <h3 style="color:#d97706">Due Within 7 Days</h3>
              <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
                <tr style="background:#fffbeb"><th style="text-align:left;padding:8px">Type</th><th style="text-align:left;padding:8px">Email</th><th style="text-align:left;padding:8px">Deadline</th></tr>
                ${upcomingRows}
              </table>
            ` : ''}
            <p><a href="${process.env.NEXTAUTH_URL}/dashboard" style="color:#16a34a">View Dashboard</a></p>
          </div>
        `,
      });
      sent++;
    } catch (e) { console.error('Alert email failed:', e); }
  }

  return NextResponse.json({ success: true, sent, upcoming: upcoming.length, overdue: overdue.length });
}
