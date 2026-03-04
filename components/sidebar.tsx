'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Home, LineChart, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigationItems = [
  {
    name: 'Dashboard',
    href: '/',
    icon: Home,
  },
  {
    name: 'Predictions',
    href: '/predictions',
    icon: Send,
  },
  {
    name: 'Results',
    href: '/results',
    icon: BarChart3,
  },
  {
    name: 'Outcomes',
    href: '/outcomes',
    icon: LineChart,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-border bg-background">
      <div className="flex flex-col h-screen">
        {/* Logo/Header */}
        <div className="border-b border-border px-6 py-6">
          <h1 className="text-xl font-bold text-foreground">ML A/B Testing</h1>
          <p className="text-sm text-muted-foreground mt-1">Framework</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-muted'
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border px-6 py-4">
          <p className="text-xs text-muted-foreground">
            Backend: {process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}
          </p>
        </div>
      </div>
    </aside>
  );
}
