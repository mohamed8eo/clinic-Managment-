import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { storage } from "./storage";

// API base URL - change this to match your backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request interceptor - add auth token to requests
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor - handle token refresh on 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = storage.getRefreshToken();

        if (!refreshToken) {
          // No refresh token available – treat as logged out
          storage.clearAll();
          window.location.href = "/auth?mode=signin";
          return Promise.reject(error);
        }

        // Call refresh endpoint
        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          {
            headers: {
              Authorization: `Bearer ${refreshToken}`,
            },
          },
        );

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        // Update stored tokens
        storage.setToken(accessToken);
        // Backend may return null when not rotating refresh token
        if (typeof newRefreshToken === "string" && newRefreshToken.length > 0) {
          storage.setRefreshToken(newRefreshToken);
        }

        // Retry original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Only clear stored tokens if backend explicitly rejects the refresh token
        const status =
          axios.isAxiosError(refreshError) && refreshError.response
            ? refreshError.response.status
            : undefined;

        if (status === 401 || status === 403) {
          storage.clearAll();
        }

        // Redirect to login, but avoid unnecessarily wiping tokens on network errors
        window.location.href = "/auth?mode=signin";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
