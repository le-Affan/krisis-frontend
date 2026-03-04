'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  BarChart3,
  Send,
  LineChart,
  ArrowRight,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { apiClient, isApiConfigured } from '@/lib/api';

interface Stats {
  total_experiments: number;
  total_predictions: number;
  total_outcomes: number;
}

interface HealthStatus {
  status: 'healthy' | 'error';
  message?: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Check if API is configured
        if (!isApiConfigured()) {
          setIsConfigured(false);
          setHealth({ status: 'error', message: 'API base URL not configured' });
          setLoading(false);
          return;
        }

        // Call health endpoint to verify backend is working
        const healthResponse = await apiClient.getHealth();
        console.log('[v0] Health check passed:', healthResponse);
        
        setHealth({ status: 'healthy' });
        setError(null);

        // For dashboard, we'll show placeholder stats
        // In a real app, we'd have a dedicated endpoint for these
        setStats({
          total_experiments: 0,
          total_predictions: 0,
          total_outcomes: 0,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to connect to backend';
        setError(message);
        setHealth({ status: 'error', message });
        console.error('[v0] Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const StatCard = ({
    title,
    value,
    icon: Icon,
    href,
  }: {
    title: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    href: string;
  }) => (
    <Link href={href} className="group">
      <Card className="p-6 hover:border-primary/50 transition-colors cursor-pointer h-full">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">
              {title}
            </p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
          </div>
          <Icon className="w-8 h-8 text-primary/60 group-hover:text-primary transition-colors" />
        </div>
      </Card>
    </Link>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to the ML A/B Testing Framework. Monitor your experiments and
          manage predictions.
        </p>
      </div>

      {/* Configuration Warning */}
      {!isConfigured && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-amber-600 mb-1">
              Configuration Required
            </h3>
            <p className="text-sm text-amber-600/80">
              The <code className="bg-amber-600/5 px-2 py-1 rounded font-mono">NEXT_PUBLIC_API_BASE_URL</code> environment variable is not set.
            </p>
            <p className="text-xs text-amber-600/60 mt-2">
              Please configure it to connect to your FastAPI backend (e.g., <code className="bg-amber-600/5 px-1 rounded font-mono">http://localhost:8000</code>).
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && isConfigured && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-destructive mb-1">
              Connection Error
            </h3>
            <p className="text-sm text-destructive/80">{error}</p>
            <p className="text-xs text-destructive/60 mt-2">
              Make sure the backend API is running at the configured{' '}
              <code className="bg-destructive/5 px-2 py-1 rounded font-mono">
                NEXT_PUBLIC_API_BASE_URL
              </code>.
            </p>
          </div>
        </div>
      )}

      {/* Health Status */}
      {health && isConfigured && (
        <div className={`border rounded-lg p-4 flex items-start gap-3 ${
          health.status === 'healthy'
            ? 'bg-green-500/10 border-green-500/20'
            : 'bg-red-500/10 border-red-500/20'
        }`}>
          <div className="flex-shrink-0 mt-0.5">
            {health.status === 'healthy' ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600" />
            )}
          </div>
          <div>
            <h3 className={`font-semibold mb-1 ${
              health.status === 'healthy' ? 'text-green-600' : 'text-red-600'
            }`}>
              {health.status === 'healthy' ? 'Backend Connected' : 'Backend Offline'}
            </h3>
            <p className={`text-sm ${
              health.status === 'healthy' ? 'text-green-600/80' : 'text-red-600/80'
            }`}>
              {health.message || 'The backend API is running and responding normally.'}
            </p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      {!loading && stats && (
        <div className="grid gap-6 md:grid-cols-3">
          <StatCard
            title="Total Experiments"
            value={stats.total_experiments}
            icon={BarChart3}
            href="/results"
          />
          <StatCard
            title="Total Predictions"
            value={stats.total_predictions}
            icon={Send}
            href="/predictions"
          />
          <StatCard
            title="Total Outcomes"
            value={stats.total_outcomes}
            icon={LineChart}
            href="/outcomes"
          />
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="space-y-3">
                <div className="h-4 bg-muted rounded w-24"></div>
                <div className="h-8 bg-muted rounded w-16"></div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Access */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Quick Access
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link href="/predictions">
            <Card className="p-4 hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    Submit Prediction
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Request a new prediction
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Card>
          </Link>

          <Link href="/results">
            <Card className="p-4 hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    View Results
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Statistical comparison
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Card>
          </Link>

          <Link href="/outcomes">
            <Card className="p-4 hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    Report Outcome
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Log actual results
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Card>
          </Link>

          <Link href="/predictions">
            <Card className="p-4 hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    Explore
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    More features
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
