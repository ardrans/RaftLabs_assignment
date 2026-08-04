import axios from 'axios';

/**
 * Axios Client — pre-configured instance with base URL and interceptors.
 *
 * In development, Vite's proxy handles CORS for relative URLs.
 * VITE_API_URL can be set to an absolute URL for production.
 */
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Response Interceptor ─────────────────────────────────────────
axiosClient.interceptors.response.use(
  response => response,
  error => {
    // Normalize error shape so components always get a usable message
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Something went wrong. Please try again.';

    return Promise.reject({ ...error, message });
  }
);

export default axiosClient;
