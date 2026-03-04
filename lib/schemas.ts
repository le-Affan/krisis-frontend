import { z } from 'zod';

export const PredictFormSchema = z.object({
  experiment_id: z.string().min(1, 'Experiment ID is required'),
  features: z.string().min(1, 'Features JSON is required').refine(
    (val) => {
      try {
        JSON.parse(val);
        return true;
      } catch {
        return false;
      }
    },
    'Features must be valid JSON'
  ),
});

export const OutcomeFormSchema = z.object({
  request_id: z.string().min(1, 'Request ID is required'),
  value: z.coerce.number('Value must be a number'),
});

export const ResultsFormSchema = z.object({
  experiment_id: z.string().min(1, 'Experiment ID is required'),
});

export type PredictFormSchemaType = z.infer<typeof PredictFormSchema>;
export type OutcomeFormSchemaType = z.infer<typeof OutcomeFormSchema>;
export type ResultsFormSchemaType = z.infer<typeof ResultsFormSchema>;
