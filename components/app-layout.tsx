'use client';

import { Sidebar } from './sidebar';
import { ApiConfigWarning } from './api-config-warning';
import { Toaster } from 'sonner';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-6">{children}</div>
      </main>
      <Toaster />
      <ApiConfigWarning />
    </div>
  );
}
