'use client';

import { useState } from 'react';
import { UserX, Search, Inbox, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OptOutEntry {
  id: string;
  email: string;
  fullName: string;
  submittedAt: string;
  source: string;
}

const MOCK_OPT_OUTS: OptOutEntry[] = [
  {
    id: 'oo_01',
    email: 'james.wilson@example.com',
    fullName: 'James Wilson',
    submittedAt: '2026-03-02',
    source: 'Opt-Out Page',
  },
  {
    id: 'oo_02',
    email: 'maria.garcia@corp.io',
    fullName: 'Maria Garcia',
    submittedAt: '2026-03-01',
    source: 'Opt-Out Page',
  },
  {
    id: 'oo_03',
    email: 'chen.wei@startup.dev',
    fullName: 'Chen Wei',
    submittedAt: '2026-02-28',
    source: 'API',
  },
  {
    id: 'oo_04',
    email: 'sarah.jones@mail.com',
    fullName: 'Sarah Jones',
    submittedAt: '2026-02-25',
    source: 'Opt-Out Page',
  },
];

function EmptyState(): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-white px-6 py-16">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50">
        <Inbox className="h-7 w-7 text-brand-500" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-gray-900">No opt-outs yet</h3>
      <p className="mt-1 text-sm text-gray-500">
        Share your CCPA opt-out page to start collecting Do Not Sell requests.
      </p>
    </div>
  );
}

export default function OptOutsPage(): JSX.Element {
  const optOuts = MOCK_OPT_OUTS;

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Opt-Outs</h1>
          <p className="mt-1 text-sm text-gray-500">
            CCPA &quot;Do Not Sell My Personal Information&quot; requests.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search opt-outs..."
              className="rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <UserX className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-500">Total Opt-Outs</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{optOuts.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <UserX className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-500">This Month</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">2</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <UserX className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-500">Via Page</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">3</p>
        </div>
      </div>

      {optOuts.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 font-semibold text-gray-600">Full Name</th>
                <th className="px-4 py-3 font-semibold text-gray-600">Email</th>
                <th className="px-4 py-3 font-semibold text-gray-600">Source</th>
                <th className="px-4 py-3 font-semibold text-gray-600">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {optOuts.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{entry.fullName}</td>
                  <td className="px-4 py-3 text-gray-600">{entry.email}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">
                      {entry.source}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{entry.submittedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Share link */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-gray-900">Your Opt-Out Page</h3>
        <p className="mt-1 text-sm text-gray-500">
          Share this link with your users or embed it on your privacy policy page.
        </p>
        <div className="mt-3 flex items-center gap-2">
          <code className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
            https://app.rightskit.io/acme-inc/opt-out
          </code>
          <button
            type="button"
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
