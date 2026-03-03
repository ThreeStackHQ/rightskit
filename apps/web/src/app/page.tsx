import Link from 'next/link';

export default function HomePage(): JSX.Element {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          Rights<span className="text-green-600">Kit</span>
        </h1>
        <p className="mt-6 text-lg text-gray-600">
          GDPR/CCPA DSAR management for indie SaaS.
          Give your users control over their data.
        </p>
        <div className="mt-8 flex gap-4 justify-center">
          <Link
            href="/login"
            className="rounded-md bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-green-500 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Sign In
          </Link>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-6 text-sm">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="font-semibold text-gray-900">Free</div>
            <div className="text-gray-500">25 requests/mo</div>
          </div>
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <div className="font-semibold text-green-700">Indie $9/mo</div>
            <div className="text-gray-500">Unlimited requests</div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="font-semibold text-gray-900">Pro $29/mo</div>
            <div className="text-gray-500">Webhooks + API</div>
          </div>
        </div>
      </div>
    </main>
  );
}
