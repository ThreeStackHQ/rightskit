'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  Mail,
  Calendar,
  Shield,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type RequestType = 'access' | 'export' | 'delete';
type RequestStatus = 'submitted' | 'verified' | 'in-progress' | 'fulfilled' | 'rejected' | 'expired';

interface TimelineStep {
  label: string;
  status: 'completed' | 'current' | 'upcoming';
  date?: string;
}

const MOCK_REQUEST = {
  id: 'req_01',
  email: 'jane.doe@example.com',
  type: 'access' as RequestType,
  status: 'in-progress' as RequestStatus,
  submittedAt: '2026-02-28T10:30:00Z',
  daysRemaining: 25,
  webhookResponse: {
    status: 200,
    body: {
      user: {
        id: 'usr_abc123',
        email: 'jane.doe@example.com',
        name: 'Jane Doe',
        created_at: '2024-06-15T08:00:00Z',
        data_categories: ['profile', 'usage', 'billing'],
      },
      records_found: 142,
      export_ready: false,
    },
  },
};

const TIMELINE: TimelineStep[] = [
  { label: 'Submitted', status: 'completed', date: 'Feb 28, 2026 10:30 AM' },
  { label: 'Verified', status: 'completed', date: 'Feb 28, 2026 10:32 AM' },
  { label: 'In Progress', status: 'current', date: 'Feb 28, 2026 11:00 AM' },
  { label: 'Fulfilled', status: 'upcoming' },
];

const typeBadgeStyles: Record<RequestType, string> = {
  access: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  export: 'bg-purple-50 text-purple-700 ring-purple-600/20',
  delete: 'bg-red-50 text-red-700 ring-red-600/20',
};

function TypeBadge({ type }: { type: RequestType }): JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset',
        typeBadgeStyles[type]
      )}
    >
      {type}
    </span>
  );
}

function ConfirmModal({
  open,
  variant,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  variant: 'fulfill' | 'reject';
  onConfirm: () => void;
  onCancel: () => void;
}): JSX.Element | null {
  const [reason, setReason] = useState('');

  if (!open) return null;

  const isFulfill = variant === 'fulfill';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-full',
              isFulfill ? 'bg-green-100' : 'bg-red-100'
            )}
          >
            {isFulfill ? (
              <Check className="h-5 w-5 text-green-600" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {isFulfill ? 'Fulfill Request' : 'Reject Request'}
            </h3>
            <p className="text-sm text-gray-500">
              {isFulfill
                ? 'Mark this request as fulfilled and notify the requester.'
                : 'Reject this request and provide a reason.'}
            </p>
          </div>
        </div>

        {!isFulfill && (
          <div className="mt-4">
            <label htmlFor="reject-reason" className="block text-sm font-medium text-gray-700">
              Rejection Reason
            </label>
            <textarea
              id="reject-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this request is being rejected..."
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              'rounded-lg px-4 py-2 text-sm font-semibold text-white',
              isFulfill
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-red-600 hover:bg-red-700'
            )}
          >
            {isFulfill ? 'Fulfill' : 'Reject'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RequestDetailPage(): JSX.Element {
  const [webhookOpen, setWebhookOpen] = useState(false);
  const [modal, setModal] = useState<'fulfill' | 'reject' | null>(null);
  const req = MOCK_REQUEST;

  return (
    <div className="mx-auto max-w-4xl">
      {/* Back link */}
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Requests
      </Link>

      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{req.email}</h1>
            <TypeBadge type={req.type} />
          </div>
          <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-4 w-4" />
              {req.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {new Date(req.submittedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Countdown */}
          <div
            className={cn(
              'flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium',
              req.daysRemaining <= 5
                ? 'border-red-200 bg-red-50 text-red-700'
                : req.daysRemaining <= 14
                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                  : 'border-gray-200 bg-white text-gray-700'
            )}
          >
            <Clock className="h-4 w-4" />
            {req.daysRemaining} days remaining
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Main content */}
        <div className="col-span-2 space-y-6">
          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setModal('fulfill')}
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-700 transition-colors"
            >
              <Check className="h-4 w-4" />
              Fulfill Request
            </button>
            <button
              type="button"
              onClick={() => setModal('reject')}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors"
            >
              <X className="h-4 w-4" />
              Reject Request
            </button>
          </div>

          {/* Webhook response */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <button
              type="button"
              onClick={() => setWebhookOpen(!webhookOpen)}
              className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-gray-50"
            >
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-semibold text-gray-900">
                  Webhook Response
                </span>
                <span className="rounded-md bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                  {req.webhookResponse.status}
                </span>
              </div>
              {webhookOpen ? (
                <ChevronDown className="h-4 w-4 text-gray-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-gray-400" />
              )}
            </button>
            {webhookOpen && (
              <div className="border-t border-gray-200 bg-gray-900 p-4">
                <pre className="overflow-x-auto text-sm text-green-400">
                  {JSON.stringify(req.webhookResponse.body, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Request details card */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-gray-900">Request Details</h3>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-gray-500">Request ID</dt>
                <dd className="mt-1 font-mono text-gray-900">{req.id}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Type</dt>
                <dd className="mt-1 capitalize text-gray-900">{req.type} data</dd>
              </div>
              <div>
                <dt className="text-gray-500">Submitted</dt>
                <dd className="mt-1 text-gray-900">
                  {new Date(req.submittedAt).toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Deadline</dt>
                <dd className="mt-1 text-gray-900">
                  {new Date(
                    new Date(req.submittedAt).getTime() + 30 * 24 * 60 * 60 * 1000
                  ).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: Timeline */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">Status Timeline</h3>
          <div className="space-y-0">
            {TIMELINE.map((step, i) => (
              <div key={step.label} className="relative flex gap-3">
                {/* Line */}
                {i < TIMELINE.length - 1 && (
                  <div
                    className={cn(
                      'absolute left-[11px] top-6 h-full w-0.5',
                      step.status === 'completed' ? 'bg-brand-500' : 'bg-gray-200'
                    )}
                  />
                )}
                {/* Dot */}
                <div className="relative z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center">
                  {step.status === 'completed' ? (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500">
                      <Check className="h-3.5 w-3.5 text-white" />
                    </div>
                  ) : step.status === 'current' ? (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-brand-500 bg-white">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-500" />
                    </div>
                  ) : (
                    <div className="h-3 w-3 rounded-full border-2 border-gray-300 bg-white" />
                  )}
                </div>
                {/* Content */}
                <div className="pb-6">
                  <p
                    className={cn(
                      'text-sm font-medium',
                      step.status === 'upcoming' ? 'text-gray-400' : 'text-gray-900'
                    )}
                  >
                    {step.label}
                  </p>
                  {step.date && (
                    <p className="mt-0.5 text-xs text-gray-500">{step.date}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmation modals */}
      <ConfirmModal
        open={modal === 'fulfill'}
        variant="fulfill"
        onConfirm={() => setModal(null)}
        onCancel={() => setModal(null)}
      />
      <ConfirmModal
        open={modal === 'reject'}
        variant="reject"
        onConfirm={() => setModal(null)}
        onCancel={() => setModal(null)}
      />
    </div>
  );
}
