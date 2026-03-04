# ML A/B Testing Dashboard

A modern Next.js frontend for the ML A/B Testing Framework. This application provides a clean, intuitive interface to manage experiments, submit predictions, view statistical results, and report outcomes.

## Features

- **Dashboard**: Overview of experiments, predictions, and outcomes
- **Predictions**: Submit prediction requests and receive variant assignments
- **Results**: View statistical comparison results with confidence intervals and interactive charts
- **Outcomes**: Report actual outcome values for statistical analysis
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Real-time Feedback**: Toast notifications for all actions

## Quick Start

### Prerequisites

- Node.js 18+ and pnpm
- A running FastAPI backend (ML A/B Testing Framework)

### Installation

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:
   Create a `.env.local` file with:
   ```
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```
   
   Replace with your actual backend URL for production deployments.

3. **Start the development server**:
   ```bash
   pnpm dev
   ```

4. **Open the application**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Environment Variables

### Required

- **`NEXT_PUBLIC_API_BASE_URL`**: The base URL of your FastAPI backend
  - Local development: `http://localhost:8000`
  - Production: `https://api.yourdomain.com`
  - **⚠️ Important**: This variable MUST be set for the application to work. If not configured, you'll see a warning card both on the dashboard and in the bottom-right corner of the app.

### Configuration

1. **For local development**: Create `.env.local` file:
   ```bash
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```

2. **For Vercel deployment**: Add in Vercel project settings → Vars:
   ```
   NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com
   ```

3. **Runtime Warning**: If the environment variable is missing, the application will:
   - Show a configuration warning on the dashboard
   - Display a notification in the bottom-right corner
   - Show helpful error messages when API calls fail

## Project Structure

```
/app
  /page.tsx              # Dashboard home page
  /predictions/page.tsx  # Prediction submission form
  /results/page.tsx      # Statistical results and charts
  /outcomes/page.tsx     # Outcome reporting form
  /layout.tsx            # Root layout with AppLayout
  /globals.css           # Global styles

/components
  /sidebar.tsx           # Navigation sidebar
  /app-layout.tsx        # Main app layout wrapper
  /ui                    # Shadcn UI components

/lib
  /api.ts                # API client with all endpoints
  /types.ts              # TypeScript type definitions
  /schemas.ts            # Zod validation schemas
  /utils.ts              # Utility functions
```

## API Integration

The dashboard connects to the following backend endpoints:

- **GET `/health`** - Health check
- **POST `/api/v1/predict`** - Request a prediction
  - Parameters: `experiment_id`, `features` (JSON object)
  - Returns: `request_id`, `model_variant`, `prediction`

- **POST `/api/v1/outcomes`** - Report an outcome
  - Parameters: `request_id`, `value` (number)
  - Returns: `success`, `message`

- **GET `/api/v1/experiments/{experiment_id}/results`** - Get statistical results
  - Parameters: `experiment_id` (path parameter)
  - Returns: means, sample sizes, confidence intervals, p-value

## Usage Workflow

1. **Submit a Prediction**
   - Navigate to "Predictions"
   - Enter experiment ID and features as JSON
   - Click "Submit Prediction Request"
   - Save the returned Request ID

2. **Wait for Outcome**
   - Let your model run and generate a prediction
   - Collect the actual outcome value

3. **Report Outcome**
   - Navigate to "Outcomes"
   - Paste the Request ID
   - Enter the outcome value
   - Click "Report Outcome"

4. **View Results**
   - Navigate to "Results"
   - Enter the experiment ID
   - Click "Get Results"
   - View the statistical comparison with charts

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Styling**: TailwindCSS + shadcn/ui components
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts for data visualization
- **API**: Fetch API with custom client wrapper
- **Notifications**: Sonner toast notifications

## API Error Handling

The application includes comprehensive error handling for all API operations:

### Configuration Errors
- **Missing `NEXT_PUBLIC_API_BASE_URL`**: 
  - Warning displayed on dashboard
  - Notification shown in bottom-right corner
  - API calls will fail with clear error message

### Connection Errors
- **Backend offline**: Error message explains the connection issue
- **Invalid URL**: Helpful message guides configuration
- **Network timeout**: Displays network connectivity error

### Request Validation
- **Predictions page**: Validates JSON syntax before submission
- **Results page**: Requires non-empty experiment ID
- **Outcomes page**: Validates request ID and outcome value

### User Feedback
- **Toast notifications**: All operations show success/error messages
- **Inline error cards**: Detailed error explanations with guidance
- **Status indicators**: Dashboard shows health status (✓ Connected / ✗ Offline)

## Troubleshooting

### Dashboard shows "API Not Configured"

**Solution**: Set the `NEXT_PUBLIC_API_BASE_URL` environment variable
```bash
export NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### Dashboard shows "Connection Error"

1. **Verify backend is running**: Check that FastAPI backend is active
   ```bash
   curl http://localhost:8000/health
   ```

2. **Check environment variable**:
   ```bash
   echo $NEXT_PUBLIC_API_BASE_URL
   ```

3. **Check CORS configuration**: Ensure your FastAPI backend has CORS enabled for your frontend URL

4. **Review browser console**: Check for detailed error messages

### Prediction submission fails with JSON error

- Ensure features are valid JSON: `{"feature1": 0.5, "feature2": 1.2}`
- Check for proper quotes around keys and strings
- Example valid features: `{"temperature": 25.5, "humidity": 60}`

### Results not found

- Verify the experiment ID is correct and has been used for predictions
- Ensure outcomes have been reported for the experiment
- Check that the experiment has sufficient data for statistics

### Outcome submission fails with 404

- Double-check that the Request ID was copied correctly from the prediction response
- Verify the request ID hasn't expired (depends on backend configuration)
- Ensure the backend can find the prediction record

### Chart not rendering in Results

- Verify the experiment has predictions and outcomes
- Check that confidence interval values are valid numbers
- Look at browser console for JavaScript errors
- Try refreshing the page

## Development

### Running Tests

```bash
pnpm test
```

### Building for Production

```bash
pnpm build
pnpm start
```

### Linting

```bash
pnpm lint
```

## Contributing

To contribute to this project:

1. Create a new branch for your feature
2. Make your changes
3. Test thoroughly with the backend running
4. Submit a pull request

## License

This project is part of the ML A/B Testing Framework.

## Support

For issues or questions:
- Check the error messages displayed in the app
- Review the browser console for technical details
- Verify backend API connectivity
- Ensure all environment variables are properly set
