'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ErrorBar,
} from 'recharts';
import { AlertCircle, Loader2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api';
import { ResultsFormSchema, ResultsFormSchemaType } from '@/lib/schemas';
import { ResultsResponse } from '@/lib/types';

export default function ResultsPage() {
  const [results, setResults] = useState<ResultsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<ResultsFormSchemaType>({
    resolver: zodResolver(ResultsFormSchema),
    defaultValues: {
      experiment_id: '',
    },
  });

  const onSubmit = async (data: ResultsFormSchemaType) => {
    try {
      setIsLoading(true);
      setError(null);
      setResults(null);

      if (!data.experiment_id.trim()) {
        throw new Error('Please enter an experiment ID');
      }

      const result = await apiClient.getResults(data.experiment_id);
      setResults(result);
      toast.success('Results loaded successfully');
    } catch (err) {
      let message = 'Failed to load results';
      
      if (err instanceof Error) {
        message = err.message;
      }
      
      setError(message);
      toast.error(message);
      console.error('[v0] Results error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Prepare chart data
  const chartData = results
    ? [
        {
          name: 'Model A',
          mean: parseFloat(results.model_a.mean.toFixed(4)),
          upper:
            results.model_a.mean + (results.confidence_interval.upper - results.difference) / 2,
          lower:
            results.model_a.mean - (results.confidence_interval.upper - results.difference) / 2,
        },
        {
          name: 'Model B',
          mean: parseFloat(results.model_b.mean.toFixed(4)),
          upper: results.confidence_interval.upper,
          lower: results.confidence_interval.lower,
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Results</h1>
        <p className="text-muted-foreground">
          View statistical comparison results between model variants
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <Card className="p-6 lg:col-span-1">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="experiment_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Experiment ID</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., experiment-001"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormDescription>
                      Enter the experiment ID to view results
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Get Results'
                )}
              </Button>
            </form>
          </Form>
        </Card>

        {/* Results Display */}
        <div className="lg:col-span-2 space-y-4">
          {error && (
            <Card className="p-4 border-destructive/50 bg-destructive/5">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-destructive mb-1">Error Loading Results</h3>
                  <p className="text-sm text-destructive/80">{error}</p>
                  <p className="text-xs text-destructive/60 mt-2">
                    {error.includes('404') && 'The experiment was not found. Check the experiment ID and try again.'}
                    {error.includes('connect') && 'Cannot connect to the backend API. Make sure it is running.'}
                    {!error.includes('404') && !error.includes('connect') && 'Please verify your input and try again.'}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {results && (
            <div className="space-y-4">
              {/* Summary Stats */}
              <div className="grid gap-3 md:grid-cols-3">
                <Card className="p-4">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                    Model A Mean
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {results.model_a.mean.toFixed(4)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    n = {results.model_a.sample_size}
                  </p>
                </Card>

                <Card className="p-4">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                    Model B Mean
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {results.model_b.mean.toFixed(4)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    n = {results.model_b.sample_size}
                  </p>
                </Card>

                <Card className="p-4">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                    Difference
                  </p>
                  <p
                    className={`text-2xl font-bold ${
                      results.difference > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {results.difference > 0 ? '+' : ''}
                    {results.difference.toFixed(4)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    p-value: {results.p_value.toFixed(4)}
                  </p>
                </Card>
              </div>

              {/* Confidence Interval */}
              <Card className="p-4 border-blue-500/20 bg-blue-500/5">
                <p className="text-xs font-semibold text-muted-foreground mb-2">
                  95% Confidence Interval
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono">
                    [{results.confidence_interval.lower.toFixed(4)},
                  </span>
                  <span className="text-sm font-mono">
                    {results.confidence_interval.upper.toFixed(4)}]
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  The estimated range of the true difference between models
                </p>
              </Card>
            </div>
          )}

          {!results && !error && (
            <Card className="p-6 border-dashed text-center">
              <p className="text-muted-foreground">
                Enter an experiment ID to view statistical results
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* Chart */}
      {results && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Mean Comparison with Confidence Intervals
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                formatter={(value: unknown) => {
                  if (typeof value === 'number') {
                    return value.toFixed(4);
                  }
                  return value;
                }}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                }}
              />
              <Legend />
              <Bar dataKey="mean" fill="hsl(var(--primary))" name="Mean">
                <ErrorBar
                  dataKey="upper"
                  type="symmetric"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}
