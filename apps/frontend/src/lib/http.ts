import axios from 'axios';
import { useAuthStore } from '@/stores/auth.store';

const http = axios.create({
  baseURL: '/api/v1/',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT
http.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.accessToken) {
    config.headers.Authorization = `Bearer ${authStore.accessToken}`;
  }
  return config;
});

// Response interceptor: unwrap data and handle 401 refresh
http.interceptors.response.use(
  (response) => {
    // If the response follows our standard ApiResponse structure, unwrap it
    if (response.data && response.data.success !== undefined && response.data.data !== undefined) {
      return response.data.data;
    }
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors by attempting token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const authStore = useAuthStore();

      try {
        await authStore.refreshTokens();
        // Update the original request with the new token
        originalRequest.headers.Authorization = `Bearer ${authStore.accessToken}`;
        return http(originalRequest);
      } catch (refreshError) {
        // If refresh fails, log out of the application
        authStore.logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export { http };
