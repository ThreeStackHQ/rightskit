'use client';

import { useState, FormEvent } from 'react';

interface OptOutPageProps {
  params: { workspaceSlug: string };
}

export default function OptOutPage({ params }: OptOutPageProps): JSX.Element {
  const [email, setEmail] = useState('');
  const [requestType, setRequestType] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await fetch('/api/widget/opt-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceSlug: params.workspaceSlug, email, type: requestType }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Something went wrong.');
        setStatus('error');
        return;
      }
      setStatus('success');
    } catch {
      setErrorMessage('Network error. Please try again.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-md space-y-6 text-center">
          <h1 className="text-2xl font-bold text-green-600">Request Submitted</h1>
          <p className="text-sm text-gray-600">
            Your privacy request has been received. You will receive a response within 30 days.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Submit a Privacy Request</h1>
          <p className="mt-2 text-sm text-gray-600">
            Powered by{' '}
            <a href="https://rightskit.com" className="text-green-600 hover:underline">
              RightsKit
            </a>
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <p className="mb-4 text-sm text-gray-600">
            You are submitting a request to workspace{' '}
            <span className="font-medium text-gray-900">{params.workspaceSlug}</span>.
          </p>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Your Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Request Type</label>
              <div className="mt-2 space-y-2">
                {(['Access my data', 'Export my data', 'Delete my data'] as const).map((option) => (
                  <label key={option} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="requestType"
                      value={option}
                      checked={requestType === option}
                      onChange={(e) => setRequestType(e.target.value)}
                      className="text-green-600"
                    />
                    <span className="text-sm text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            </div>
            {status === 'error' && (
              <p className="text-sm text-red-600">{errorMessage}</p>
            )}
            <button
              type="submit"
              disabled={status === 'loading' || !email || !requestType}
              className="w-full rounded-md bg-green-600 py-2 text-sm font-semibold text-white hover:bg-green-500 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {status === 'loading' ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>
        <p className="text-center text-xs text-gray-500">
          Your request will be processed within 30 days per GDPR/CCPA requirements.
        </p>
      </div>
    </main>
  );
}
