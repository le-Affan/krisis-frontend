'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { AlertCircle, CheckCircle, Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api';
import { PredictFormSchema, PredictFormSchemaType } from '@/lib/schemas';
import { PredictResponse } from '@/lib/types';

export default function PredictionsPage() {
  const [response, setResponse] = useState<PredictResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<PredictFormSchemaType>({
    resolver: zodResolver(PredictFormSchema),
    defaultValues: {
      experiment_id: '',
      features: '{\n  "feature1": 0.5,\n  "feature2": 1.2\n}',
    },
  });

  const onSubmit = async (data: PredictFormSchemaType) => {
    try {
      setIsLoading(true);
      setError(null);
      setResponse(null);

      // Validate JSON features
      let features: Record<string, unknown>;
      try {
        features = JSON.parse(data.features);
      } catch {
        throw new Error('Invalid JSON format in features. Please check the JSON syntax.');
      }

      const result = await apiClient.predict(data.experiment_id, features);

      setResponse(result);
      toast.success('Prediction request submitted successfully');
    } catch (err) {
      let message = 'Failed to submit prediction';
      
      if (err instanceof SyntaxError) {
        message = 'Invalid JSON in features field. Please check the format.';
      } else if (err instanceof Error) {
        message = err.message;
      }
      
      setError(message);
      toast.error(message);
      console.error('[v0] Prediction error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Predictions</h1>
        <p className="text-muted-foreground">
          Submit a prediction request to get a model variant assignment and
          prediction value.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form */}
        <Card className="p-6">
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
                      The ID of the experiment to get a prediction for
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="features"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Features (JSON)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='{"feature1": 0.5, "feature2": 1.2}'
                        {...field}
                        disabled={isLoading}
                        className="font-mono text-sm min-h-32"
                      />
                    </FormControl>
                    <FormDescription>
                      Features as JSON object for the prediction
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
                  'Submit Prediction Request'
                )}
              </Button>
            </form>
          </Form>
        </Card>

        {/* Response */}
        <div className="space-y-4">
          {error && (
            <Card className="p-4 border-destructive/50 bg-destructive/5">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-destructive mb-1">Error Submitting Prediction</h3>
                  <p className="text-sm text-destructive/80">{error}</p>
                  <p className="text-xs text-destructive/60 mt-2">
                    {error.includes('JSON') && 'Make sure your features are valid JSON. Example: {"feature1": 0.5, "feature2": 1.2}'}
                    {error.includes('connect') && 'Check that your backend API is running and the NEXT_PUBLIC_API_BASE_URL is configured correctly.'}
                    {!error.includes('JSON') && !error.includes('connect') && 'Please check your input and try again.'}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {response && (
            <Card className="p-6 border-green-500/50 bg-green-500/5">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <h3 className="font-semibold text-green-600">
                    Prediction Submitted
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="bg-background rounded p-3 border border-border">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">
                      Request ID
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-sm font-mono text-foreground break-all">
                        {response.request_id}
                      </code>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          copyToClipboard(response.request_id)
                        }
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="bg-background rounded p-3 border border-border">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">
                      Model Variant
                    </p>
                    <p className="text-sm font-mono text-foreground">
                      {response.model_variant}
                    </p>
                  </div>

                  <div className="bg-background rounded p-3 border border-border">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">
                      Prediction Value
                    </p>
                    <p className="text-lg font-bold text-foreground">
                      {response.prediction.toFixed(4)}
                    </p>
                  </div>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded p-3">
                  <p className="text-xs text-blue-600">
                    Save the <strong>Request ID</strong> to report the outcome
                    later.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {!response && !error && (
            <Card className="p-6 border-dashed text-center">
              <p className="text-muted-foreground">
                Submit a prediction request to see the results here
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
