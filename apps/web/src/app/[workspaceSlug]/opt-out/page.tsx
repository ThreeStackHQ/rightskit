'use client';

import { useState } from 'react';
import { Shield, Check, ExternalLink } from 'lucide-react';

interface OptOutPageProps {
  params: { workspaceSlug: string };
}

export default function OptOutPage({ params }: OptOutPageProps): JSX.Element {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white p-4">
        <div className="w-full max-w-lg text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
            <Check className="h-8 w-8 text-brand-500" />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            Opt-Out Request Submitted
          </h1>
          <p className="mt-3 text-gray-600">
            Your &quot;Do Not Sell My Personal Information&quot; request has been received.
            We will process your request in accordance with the California Consumer
            Privacy Act (CCPA).
          </p>
          <p className="mt-4 text-sm text-gray-500">
            A confirmation has been sent to <strong className="text-gray-700">{email}</strong>.
          </p>
          <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4 text-left text-sm text-gray-600">
            <p className="font-medium text-gray-900">What happens next?</p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>Your request will be verified via email</li>
              <li>We will stop selling your personal information within 15 business days</li>
              <li>You will receive a confirmation once the process is complete</li>
            </ul>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50">
            <Shield className="h-6 w-6 text-brand-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Do Not Sell My Personal Information
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Request submitted to{' '}
            <span className="font-medium text-gray-700">
              {params.workspaceSlug.replace(/-/g, ' ')}
            </span>
          </p>
        </div>

        {/* CCPA explanation */}
        <div className="mb-6 rounded-lg border border-brand-100 bg-brand-50/50 p-4 text-sm text-gray-700">
          <p className="font-medium text-gray-900">Your rights under CCPA</p>
          <p className="mt-1 text-gray-600">
            Under the California Consumer Privacy Act, you have the right to opt out of
            the sale of your personal information. Once you submit this form, the business
            must stop selling your personal information and cannot ask you to re-authorize
            for at least 12 months.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="full-name" className="block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              id="full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Doe"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-brand-500 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-600 transition-colors"
          >
            Submit Opt-Out Request
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 space-y-3 border-t border-gray-200 pt-6">
          <p className="text-center text-xs text-gray-500">
            Your request will be processed in accordance with CCPA requirements.
          </p>
          <div className="flex items-center justify-center gap-1 text-xs text-gray-400">
            <Shield className="h-3 w-3" />
            <span>
              Powered by{' '}
              <a
                href="https://rightskit.io"
                className="text-brand-500 hover:text-brand-600"
                target="_blank"
                rel="noopener noreferrer"
              >
                RightsKit
              </a>
            </span>
          </div>

          {/* Embeddable link */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-center">
            <p className="text-xs text-gray-500">
              <ExternalLink className="mr-1 inline h-3 w-3" />
              Shareable link:{' '}
              <code className="font-mono text-gray-700">
                https://app.rightskit.io/{params.workspaceSlug}/opt-out
              </code>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
