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
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api';
import { OutcomeFormSchema, OutcomeFormSchemaType } from '@/lib/schemas';

export default function OutcomesPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<OutcomeFormSchemaType>({
    resolver: zodResolver(OutcomeFormSchema),
    defaultValues: {
      request_id: '',
      value: undefined,
    },
  });

  const onSubmit = async (data: OutcomeFormSchemaType) => {
    try {
      setIsLoading(true);
      setError(null);
      setSubmitted(false);

      if (!data.request_id.trim()) {
        throw new Error('Please provide a request ID');
      }

      await apiClient.reportOutcome(data.request_id, data.value);

      setSubmitted(true);
      form.reset();
      toast.success('Outcome reported successfully');
    } catch (err) {
      let message = 'Failed to report outcome';
      
      if (err instanceof Error) {
        message = err.message;
      }
      
      setError(message);
      toast.error(message);
      console.error('[v0] Outcome error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Outcomes</h1>
        <p className="text-muted-foreground">
          Report the actual outcome value for a prediction request to collect
          data for statistical analysis.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:max-w-2xl">
        {/* Form */}
        <Card className="p-6 md:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="request_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Request ID</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Paste the request ID from your prediction"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormDescription>
                      The unique ID returned when you submitted a prediction
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Outcome Value</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0.0"
                        step="0.01"
                        {...field}
                        disabled={isLoading}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value ? parseFloat(e.target.value) : ''
                          )
                        }
                      />
                    </FormControl>
                    <FormDescription>
                      The actual outcome value observed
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
                    Submitting...
                  </>
                ) : (
                  'Report Outcome'
                )}
              </Button>
            </form>
          </Form>
        </Card>

        {/* Success State */}
        {submitted && (
          <Card className="p-6 md:col-span-2 border-green-500/50 bg-green-500/5">
            <div className="flex gap-3 mb-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-green-600">Success</h3>
                <p className="text-sm text-green-600/80 mt-1">
                  Outcome has been recorded successfully. The data will be used
                  for statistical analysis.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="p-6 md:col-span-2 border-destructive/50 bg-destructive/5">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-destructive mb-1">Error Reporting Outcome</h3>
                <p className="text-sm text-destructive/80">{error}</p>
                <p className="text-xs text-destructive/60 mt-2">
                  {error.includes('404') && 'The request ID was not found. Check it was copied correctly from your prediction.'}
                  {error.includes('connect') && 'Cannot connect to the backend API. Make sure it is running.'}
                  {!error.includes('404') && !error.includes('connect') && 'Please verify your inputs and try again.'}
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Info Card */}
      <Card className="p-6 bg-muted/50 border-muted">
        <h3 className="font-semibold text-foreground mb-3">How to use</h3>
        <ol className="space-y-2 text-sm text-muted-foreground">
          <li>
            <span className="font-semibold text-foreground">1. Submit a prediction</span> on
            the Predictions page and save the request ID
          </li>
          <li>
            <span className="font-semibold text-foreground">2. Wait for the outcome</span> to
            occur in your application
          </li>
          <li>
            <span className="font-semibold text-foreground">3. Report the outcome</span> here
            using the request ID and the actual value
          </li>
          <li>
            <span className="font-semibold text-foreground">4. View results</span> on the
            Results page to see the statistical analysis
          </li>
        </ol>
      </Card>
    </div>
  );
}
