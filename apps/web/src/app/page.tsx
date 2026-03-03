import Link from 'next/link';
import {
  Shield,
  Clock,
  MousePointerClick,
  UserX,
  Webhook,
  ArrowRight,
  Check,
  Code2,
  Zap,
  TestTube,
} from 'lucide-react';

const features = [
  {
    icon: Clock,
    title: 'Automatic 30-Day Deadlines',
    description:
      'Never miss a GDPR deadline. Every request gets an automatic countdown timer with email reminders.',
  },
  {
    icon: MousePointerClick,
    title: 'One-Click Fulfillment',
    description:
      'Review, approve, and fulfill data requests with a single click. Bulk actions for high-volume teams.',
  },
  {
    icon: UserX,
    title: 'CCPA Opt-Out Pages',
    description:
      'Hosted "Do Not Sell" pages for CCPA compliance. Branded, shareable, and ready in seconds.',
  },
  {
    icon: Webhook,
    title: 'Webhook Integration',
    description:
      'Connect to your backend with webhooks. Automatically pull user data for review before fulfilling requests.',
  },
] as const;

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/mo',
    description: 'For side projects and testing',
    features: ['25 requests/month', '1 workspace', 'Email notifications', 'CCPA opt-out page'],
    cta: 'Get Started Free',
    highlighted: false,
  },
  {
    name: 'Indie',
    price: '$9',
    period: '/mo',
    description: 'For indie hackers and small SaaS',
    features: [
      'Unlimited requests',
      '3 workspaces',
      'Webhook integration',
      'Custom branding',
      'Priority email support',
    ],
    cta: 'Start Indie Plan',
    highlighted: true,
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/mo',
    description: 'For teams and growing companies',
    features: [
      'Unlimited requests',
      'Unlimited workspaces',
      'Team members & roles',
      'Data export (CSV, JSON)',
      'Audit log',
      'Slack integration',
    ],
    cta: 'Start Pro Plan',
    highlighted: false,
  },
] as const;

const steps = [
  {
    number: '1',
    icon: Code2,
    title: 'Add the Widget',
    description: 'Drop a 2-line script tag into your site. The widget handles the DSAR form for you.',
  },
  {
    number: '2',
    icon: Webhook,
    title: 'Configure Webhook',
    description: 'Point your webhook URL to your backend. RightsKit will call it when requests come in.',
  },
  {
    number: '3',
    icon: TestTube,
    title: 'Test & Go Live',
    description: 'Submit a test request. Verify the webhook fires. You\'re GDPR-ready.',
  },
] as const;

export default function HomePage(): JSX.Element {
  return (
    <main className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-brand-500" />
            <span className="text-lg font-bold text-gray-900">
              Rights<span className="text-brand-500">Kit</span>
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="text-sm text-gray-600 hover:text-gray-900">
              Features
            </a>
            <a href="#pricing" className="text-sm text-gray-600 hover:text-gray-900">
              Pricing
            </a>
            <a href="#setup" className="text-sm text-gray-600 hover:text-gray-900">
              Setup
            </a>
            <Link
              href="/login"
              className="text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-600 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
            <Shield className="h-3.5 w-3.5" />
            Privacy compliance for indie SaaS
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight text-gray-900">
            GDPR compliance{' '}
            <span className="text-brand-500">in 5 minutes</span>
          </h1>
          <p className="mt-6 text-lg text-gray-600">
            Embeddable DSAR widget for your website. Handle subject access requests,
            track 30-day deadlines, and manage CCPA opt-outs — all from one dashboard.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-brand-600 transition-colors"
            >
              Start Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#setup"
              className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              See How It Works
            </a>
          </div>
        </div>

        {/* Code snippet */}
        <div className="mx-auto mt-14 max-w-2xl">
          <div className="overflow-hidden rounded-xl border border-gray-200 shadow-lg">
            <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-2.5">
              <div className="h-3 w-3 rounded-full bg-red-400" />
              <div className="h-3 w-3 rounded-full bg-yellow-400" />
              <div className="h-3 w-3 rounded-full bg-green-400" />
              <span className="ml-2 text-xs text-gray-500">index.html</span>
            </div>
            <div className="bg-gray-900 p-5">
              <pre className="text-sm leading-relaxed">
                <code>
                  <span className="text-gray-500">{'<!-- Add before </body> -->'}</span>
                  {'\n'}
                  <span className="text-pink-400">{'<script'}</span>
                  <span className="text-brand-400">{' src'}</span>
                  <span className="text-white">=</span>
                  <span className="text-yellow-300">{'"https://cdn.rightskit.io/widget.js"'}</span>
                  {'\n'}
                  <span className="text-brand-400">{'  data-key'}</span>
                  <span className="text-white">=</span>
                  <span className="text-yellow-300">{'"rk_live_xxx"'}</span>
                  <span className="text-pink-400">{'>'}</span>
                  <span className="text-pink-400">{'</script>'}</span>
                </code>
              </pre>
            </div>
          </div>
          <p className="mt-3 text-center text-sm text-gray-500">
            Two lines of code. That&apos;s it.
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-gray-100 bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Everything you need for DSAR compliance
            </h2>
            <p className="mt-3 text-gray-600">
              Built for developers who need GDPR/CCPA compliance without the enterprise price tag.
            </p>
          </div>
          <div className="mt-14 grid grid-cols-2 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-gray-200 bg-white p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50">
                  <feature.icon className="h-5 w-5 text-brand-500" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-gray-100 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Simple, transparent pricing
            </h2>
            <p className="mt-3 text-gray-600">
              Start free. Upgrade when you grow. No hidden fees.
            </p>
          </div>
          <div className="mt-14 grid grid-cols-3 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl border p-6 ${
                  plan.highlighted
                    ? 'border-brand-500 bg-white shadow-lg shadow-brand-500/10 ring-1 ring-brand-500'
                    : 'border-gray-200 bg-white'
                }`}
              >
                {plan.highlighted && (
                  <span className="mb-4 inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                <p className="mt-1 text-sm text-gray-500">{plan.description}</p>
                <div className="mt-4 flex items-baseline">
                  <span className="text-4xl font-extrabold text-gray-900">{plan.price}</span>
                  <span className="ml-1 text-gray-500">{plan.period}</span>
                </div>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                      <Check className="h-4 w-4 flex-shrink-0 text-brand-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`mt-8 block w-full rounded-lg py-2.5 text-center text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-brand-500 text-white shadow-sm hover:bg-brand-600'
                      : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Setup guide */}
      <section id="setup" className="border-t border-gray-100 bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Up and running in 3 steps
            </h2>
            <p className="mt-3 text-gray-600">
              No SDKs, no complex integrations. Just a script tag and a webhook.
            </p>
          </div>
          <div className="mt-14 grid grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-lg font-bold text-white">
                  {step.number}
                </div>
                <h3 className="mt-4 text-base font-semibold text-gray-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ConsentKit cross-sell */}
      <section className="border-t border-gray-100 py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-sidebar to-slate-800">
            <div className="px-8 py-10 text-center">
              <p className="text-sm font-medium text-brand-400">From the makers of RightsKit</p>
              <h3 className="mt-2 text-2xl font-bold text-white">
                Need cookie consent too?
              </h3>
              <p className="mx-auto mt-3 max-w-lg text-sm text-slate-300">
                ConsentKit is our lightweight cookie consent banner. GDPR-compliant,
                developer-friendly, and designed to work perfectly alongside RightsKit.
              </p>
              <a
                href="https://consentkit.io"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Learn about ConsentKit
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-brand-500" />
            <span className="text-sm font-bold text-gray-900">
              Rights<span className="text-brand-500">Kit</span>
            </span>
          </div>
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} RightsKit. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
