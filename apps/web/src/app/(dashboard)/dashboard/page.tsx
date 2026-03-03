'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Shield,
  Search,
  Inbox,
  Plus,
  Clock,
  CheckSquare,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type RequestType = 'access' | 'export' | 'delete';
type RequestStatus = 'pending' | 'in-progress' | 'fulfilled' | 'expired';

interface DsarRequest {
  id: string;
  email: string;
  type: RequestType;
  status: RequestStatus;
  submittedAt: string;
  daysRemaining: number;
}

const MOCK_REQUESTS: DsarRequest[] = [
  {
    id: 'req_01',
    email: 'jane.doe@example.com',
    type: 'access',
    status: 'pending',
    submittedAt: '2026-02-28',
    daysRemaining: 25,
  },
  {
    id: 'req_02',
    email: 'bob.smith@corp.io',
    type: 'delete',
    status: 'in-progress',
    submittedAt: '2026-02-20',
    daysRemaining: 17,
  },
  {
    id: 'req_03',
    email: 'alice@startup.dev',
    type: 'export',
    status: 'fulfilled',
    submittedAt: '2026-01-15',
    daysRemaining: 0,
  },
  {
    id: 'req_04',
    email: 'mark@enterprise.com',
    type: 'access',
    status: 'expired',
    submittedAt: '2026-01-01',
    daysRemaining: 0,
  },
  {
    id: 'req_05',
    email: 'sarah.k@mail.com',
    type: 'delete',
    status: 'pending',
    submittedAt: '2026-03-01',
    daysRemaining: 28,
  },
];

const typeBadgeStyles: Record<RequestType, string> = {
  access: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  export: 'bg-purple-50 text-purple-700 ring-purple-600/20',
  delete: 'bg-red-50 text-red-700 ring-red-600/20',
};

const statusBadgeStyles: Record<RequestStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  'in-progress': 'bg-blue-50 text-blue-700 ring-blue-600/20',
  fulfilled: 'bg-green-50 text-green-700 ring-green-600/20',
  expired: 'bg-red-50 text-red-700 ring-red-600/20',
};

function TypeBadge({ type }: { type: RequestType }): JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium capitalize ring-1 ring-inset',
        typeBadgeStyles[type]
      )}
    >
      {type}
    </span>
  );
}

function StatusBadge({ status }: { status: RequestStatus }): JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium capitalize ring-1 ring-inset',
        statusBadgeStyles[status]
      )}
    >
      {status}
    </span>
  );
}

function CountdownBadge({ days }: { days: number }): JSX.Element {
  if (days <= 0) {
    return <span className="text-sm text-gray-400">—</span>;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-sm font-medium',
        days <= 5 ? 'text-red-600' : days <= 14 ? 'text-amber-600' : 'text-gray-700'
      )}
    >
      <Clock className="h-3.5 w-3.5" />
      {days}d
    </span>
  );
}

function LoadingSkeleton(): JSX.Element {
  return (
    <div className="animate-pulse space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4">
          <div className="h-4 w-48 rounded bg-gray-200" />
          <div className="h-5 w-16 rounded bg-gray-200" />
          <div className="h-5 w-20 rounded bg-gray-200" />
          <div className="ml-auto h-4 w-12 rounded bg-gray-200" />
          <div className="h-4 w-24 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

function EmptyState(): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-white px-6 py-16">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50">
        <Inbox className="h-7 w-7 text-brand-500" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-gray-900">No requests yet</h3>
      <p className="mt-1 text-sm text-gray-500">
        Add the RightsKit widget to your site to start receiving DSAR requests.
      </p>
      <button
        type="button"
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-600 transition-colors"
      >
        <Plus className="h-4 w-4" />
        Install Widget
      </button>
    </div>
  );
}

export default function DashboardPage(): JSX.Element {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showLoading, setShowLoading] = useState(false);
  const requests = MOCK_REQUESTS;

  const toggleSelect = (id: string): void => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = (): void => {
    if (selected.size === requests.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(requests.map((r) => r.id)));
    }
  };

  if (showLoading) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Requests</h1>
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Requests</h1>
        </div>
        <EmptyState />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Requests</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage incoming data subject access requests.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search requests..."
              className="rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-brand-200 bg-brand-50 px-4 py-2.5">
          <span className="text-sm font-medium text-brand-700">
            {selected.size} selected
          </span>
          <div className="h-4 w-px bg-brand-200" />
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            Fulfill
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reject
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={selected.size === requests.length}
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                />
              </th>
              <th className="px-4 py-3 font-semibold text-gray-600">Requester Email</th>
              <th className="px-4 py-3 font-semibold text-gray-600">Type</th>
              <th className="px-4 py-3 font-semibold text-gray-600">Status</th>
              <th className="px-4 py-3 font-semibold text-gray-600">Deadline</th>
              <th className="px-4 py-3 font-semibold text-gray-600">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {requests.map((req) => (
              <tr
                key={req.id}
                className={cn(
                  'transition-colors hover:bg-gray-50',
                  selected.has(req.id) && 'bg-brand-50/50'
                )}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(req.id)}
                    onChange={() => toggleSelect(req.id)}
                    className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                  />
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/requests/${req.id}`}
                    className="font-medium text-gray-900 hover:text-brand-600"
                  >
                    {req.email}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <TypeBadge type={req.type} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={req.status} />
                </td>
                <td className="px-4 py-3">
                  <CountdownBadge days={req.daysRemaining} />
                </td>
                <td className="px-4 py-3 text-gray-500">{req.submittedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
