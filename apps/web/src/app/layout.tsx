import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RightsKit — GDPR/CCPA DSAR Management',
  description:
    'Handle data subject access requests with ease. Embeddable widget, automatic deadlines, CCPA opt-out pages. GDPR and CCPA compliant.',
  openGraph: {
    title: 'RightsKit — GDPR Compliance in 5 Minutes',
    description:
      'Embeddable DSAR widget for indie SaaS. Automatic 30-day deadlines, one-click fulfillment, CCPA opt-out pages.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 font-sans text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
