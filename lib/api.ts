import {
  PredictResponse,
  OutcomeResponse,
  ResultsResponse,
  HealthResponse,
} from './types';

const getBaseUrl = () => {
  if (typeof window === 'undefined') {
    // Server-side
    return process.env.NEXT_PUBLIC_API_BASE_URL;
  }
  // Client-side
  return process.env.NEXT_PUBLIC_API_BASE_URL;
};

export const isApiConfigured = (): boolean => {
  const baseUrl = getBaseUrl();
  return !!baseUrl && baseUrl.trim() !== '';
};

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = getBaseUrl() || '';
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    if (!this.baseUrl) {
      throw new Error(
        'API base URL is not configured. Please set NEXT_PUBLIC_API_BASE_URL environment variable.'
      );
    }

    const url = `${this.baseUrl}${endpoint}`;
    console.log('[v0] Making API request to:', url);

    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        let errorMessage = `API error: ${response.status}`;

        try {
          const errorData = await response.json();
          if (errorData.detail) {
            errorMessage = errorData.detail;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch {
          // If response is not JSON, use status text
          errorMessage = `API error: ${response.status} ${response.statusText}`;
        }

        console.error('[v0] API error:', errorMessage);
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('[v0] API response:', data);
      return data as T;
    } catch (error) {
      if (error instanceof TypeError) {
        // Network errors typically throw TypeError
        const networkError = `Failed to connect to API at ${this.baseUrl}. Make sure the backend is running and the URL is correct.`;
        console.error('[v0] Network error:', networkError);
        throw new Error(networkError);
      }

      // Re-throw Error instances
      if (error instanceof Error) {
        throw error;
      }

      throw new Error('An unexpected error occurred');
    }
  }

  async getHealth(): Promise<HealthResponse> {
    return this.request<HealthResponse>('/health');
  }

  async predict(
    experimentId: string,
    features: Record<string, unknown>
  ): Promise<PredictResponse> {
    return this.request<PredictResponse>('/api/v1/predict', {
      method: 'POST',
      body: JSON.stringify({
        experiment_id: experimentId,
        features,
      }),
    });
  }

  async reportOutcome(
    requestId: string,
    value: number
  ): Promise<OutcomeResponse> {
    return this.request<OutcomeResponse>('/api/v1/outcomes', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId,
        value,
      }),
    });
  }

  async getResults(experimentId: string): Promise<ResultsResponse> {
    return this.request<ResultsResponse>(
      `/api/v1/experiments/${experimentId}/results`
    );
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
