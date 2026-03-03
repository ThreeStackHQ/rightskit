import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RightsKit — GDPR/CCPA DSAR Management',
  description: 'Handle data subject access requests with ease. GDPR and CCPA compliant.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
