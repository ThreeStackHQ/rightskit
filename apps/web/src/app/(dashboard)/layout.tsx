'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Shield,
  UserX,
  Settings,
  CreditCard,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Requests', href: '/dashboard', icon: Shield },
  { label: 'Opt-Outs', href: '/opt-outs', icon: UserX },
  { label: 'Settings', href: '/settings', icon: Settings },
  { label: 'Billing', href: '/billing', icon: CreditCard },
] as const;

function getBreadcrumbs(pathname: string): { label: string; href: string }[] {
  const crumbs: { label: string; href: string }[] = [
    { label: 'Dashboard', href: '/dashboard' },
  ];

  if (pathname.startsWith('/opt-outs')) {
    crumbs.push({ label: 'Opt-Outs', href: '/opt-outs' });
  } else if (pathname.startsWith('/requests/')) {
    crumbs.push({ label: 'Requests', href: '/dashboard' });
    crumbs.push({ label: 'Request Detail', href: pathname });
  } else if (pathname.startsWith('/settings')) {
    crumbs.push({ label: 'Settings', href: '/settings' });
  } else if (pathname.startsWith('/billing')) {
    crumbs.push({ label: 'Billing', href: '/billing' });
  }

  return crumbs;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col bg-sidebar">
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 py-5">
          <Shield className="h-7 w-7 text-brand-500" />
          <span className="text-lg font-bold text-white">
            Rights<span className="text-brand-400">Kit</span>
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                item.href === '/dashboard'
                  ? pathname === '/dashboard' || pathname.startsWith('/requests/')
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-brand-500/15 text-brand-400'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    )}
                  >
                    <item.icon className="h-4.5 w-4.5" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User section */}
        <div className="border-t border-white/10 px-3 py-4">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/20 text-sm font-semibold text-brand-400">
              A
            </div>
            <div className="flex-1 truncate">
              <p className="truncate text-sm font-medium text-white">Acme Inc</p>
              <p className="truncate text-xs text-slate-400">admin@acme.com</p>
            </div>
            <button
              type="button"
              className="rounded-md p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex h-14 items-center border-b border-gray-200 bg-white px-6">
          <nav className="flex items-center gap-1 text-sm">
            {breadcrumbs.map((crumb, i) => (
              <span key={crumb.href} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-gray-400" />}
                {i === breadcrumbs.length - 1 ? (
                  <span className="font-medium text-gray-900">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="text-gray-500 hover:text-gray-700">
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto bg-gray-50 p-6">{children}</main>
      </div>
    </div>
  );
}
