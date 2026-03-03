export const dynamic = 'force-dynamic';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db, workspaces, requests } from '@rightskit/db';
import { eq, inArray, count } from 'drizzle-orm';

export default async function DashboardPage(): Promise<JSX.Element> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Please sign in to view your dashboard.</p>
      </div>
    );
  }

  const userWorkspaces = await db.select({ id: workspaces.id }).from(workspaces).where(eq(workspaces.ownerId, session.user.id));
  const workspaceIds = userWorkspaces.map(w => w.id);

  let accessCount = 0;
  let exportCount = 0;
  let deleteCount = 0;

  if (workspaceIds.length > 0) {
    const counts = await db
      .select({ type: requests.type, count: count() })
      .from(requests)
      .where(inArray(requests.workspaceId, workspaceIds))
      .groupBy(requests.type);

    for (const row of counts) {
      if (row.type === 'access') accessCount = row.count;
      else if (row.type === 'export') exportCount = row.count;
      else if (row.type === 'delete') deleteCount = row.count;
    }
  }

  const cards = [
    { label: 'Access Requests', count: accessCount },
    { label: 'Export Requests', count: exportCount },
    { label: 'Delete Requests', count: deleteCount },
  ] as const;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="mt-2 text-gray-600">Manage your DSAR requests here.</p>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {cards.map(({ label, count }) => (
          <div key={label} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-sm font-medium text-gray-500">{label}</div>
            <div className="mt-1 text-3xl font-bold text-gray-900">{count}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
