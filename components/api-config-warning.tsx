'use client';

import { AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { isApiConfigured } from '@/lib/api';

export function ApiConfigWarning() {
  if (isApiConfigured()) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 max-w-sm z-50">
      <Card className="p-4 border-amber-500/50 bg-amber-500/10">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-amber-600">API Not Configured</h3>
            <p className="text-sm text-amber-600/80 mt-1">
              Please set the <code className="bg-amber-600/10 px-1 rounded text-xs font-mono">NEXT_PUBLIC_API_BASE_URL</code> environment variable to connect to your backend.
            </p>
            <p className="text-xs text-amber-600/60 mt-2">
              Example: <code className="bg-amber-600/10 px-1 rounded text-xs font-mono">http://localhost:8000</code>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
