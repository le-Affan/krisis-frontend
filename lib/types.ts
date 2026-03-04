// API Response Types

export interface PredictResponse {
  request_id: string;
  model_variant: string;
  prediction: number;
}

export interface OutcomeResponse {
  success: boolean;
  message: string;
}

export interface ResultsResponse {
  experiment_id: string;
  model_a: {
    mean: number;
    sample_size: number;
  };
  model_b: {
    mean: number;
    sample_size: number;
  };
  difference: number;
  confidence_interval: {
    lower: number;
    upper: number;
  };
  p_value: number;
}

export interface HealthResponse {
  status: string;
}

// Form Data Types

export interface PredictFormData {
  experiment_id: string;
  features: string; // JSON string
}

export interface OutcomeFormData {
  request_id: string;
  value: number;
}

export interface ResultsFormData {
  experiment_id: string;
}

// Dashboard Stats

export interface DashboardStats {
  total_experiments: number;
  total_predictions: number;
  total_outcomes: number;
}
