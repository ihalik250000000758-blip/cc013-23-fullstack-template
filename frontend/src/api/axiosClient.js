import axios from 'axios';

/**
 * Tier 1 -> Tier 2 Bridge (The Waiter carrying orders between Dining Room & Kitchen)
 *
 * Notice: React NEVER connects to MySQL directly.
 * Every database read/write travels over HTTP as JSON to our Laravel API on :8000.
 */
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Simple callback hook so LifecycleTracer can display every live HTTP request
let traceListener = null;

export function setTraceListener(listener) {
  traceListener = listener;
}

function buildFullUrl(config) {
  const base = (config?.baseURL || API_BASE_URL).replace(/\/$/, '');
  const path = (config?.url || '').replace(/^\//, '');
  return `${base}/${path}`;
}

// 1. Before sending request: start a high-resolution stopwatch
axiosClient.interceptors.request.use((config) => {
  config.metadata = { startTime: performance.now() };
  return config;
});

// 2. When Laravel sends back a successful JSON "Plated Dish" (200 OK, 201 Created, etc.)
axiosClient.interceptors.response.use(
  (response) => {
    const startTime = response.config?.metadata?.startTime ?? performance.now();
    const durationMs = Math.max(1, Math.round(performance.now() - startTime));

    if (traceListener) {
      traceListener({
        method: (response.config.method || 'GET').toUpperCase(),
        url: buildFullUrl(response.config),
        status: response.status,
        statusText: response.statusText || (response.status === 201 ? 'Created' : 'OK'),
        durationMs,
        data: response.data,
        isError: false,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    return response;
  },
  // 3. When Laravel rejects bad input (422 Unprocessable Entity) or the server is unreachable
  (error) => {
    const startTime = error.config?.metadata?.startTime ?? performance.now();
    const durationMs = Math.max(1, Math.round(performance.now() - startTime));
    const status = error.response?.status ?? 0;
    const statusText =
      error.response?.statusText ||
      (status === 422
        ? 'Unprocessable Entity'
        : status === 0
          ? 'Network / CORS Error'
          : 'Request Error');

    if (traceListener) {
      traceListener({
        method: (error.config?.method || 'GET').toUpperCase(),
        url: buildFullUrl(error.config),
        status,
        statusText,
        durationMs,
        data: error.response?.data ?? {
          error: error.message,
          hint: 'Confirm php artisan serve is running on http://127.0.0.1:8000',
        },
        isError: true,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
