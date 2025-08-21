import { clearAuth, getAuth, setAccessToken, setRefreshToken } from "app/auth/hooks/useAuth";
import axios from "axios";
const baseUrl= process.env.REACT_APP_API_BASE_URL || "http://localhost:8000/api";
const api = axios.create({
  baseURL: baseUrl,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor: attach token
api.interceptors.request.use(
  (config) => {
    const { accessToken, user } = getAuth();
    if (accessToken && user) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedRequestsQueue = [];

const processQueue = (error, token = null) => {
  failedRequestsQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedRequestsQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._isRetry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedRequestsQueue.push({
            resolve: (token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._isRetry = true;
      isRefreshing = true;

      try {
        // Use a separate axios instance to avoid interceptor recursion
        const refreshToken = localStorage.getItem("refreshToken");
        const refreshResponse = await axios.post(
          `${baseUrl}/auth/refresh`,
          {
            refreshToken
          },
          { headers: { "Content-Type": "application/json" } }
        );

        const newAccessToken = refreshResponse.data.token;
        const newRefreshToken = refreshResponse.data.refreshToken;

        setAccessToken(newAccessToken);
        if (newRefreshToken) {
          setRefreshToken(newRefreshToken);
        }

        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearAuth();
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response) {
      return Promise.reject({
        status: error.response.status,
        message: error.response.data?.message || "Request failed",
        data: error.response.data,
      });
    } else {
      return Promise.reject({
        message: "Network error. Try again later.",
      });
    }
  }
);

const handleError = (error) => {
  throw error;
};

export const getRequest = async (url, params = {}) => {
  try {
    const response = await api.get(url, { params });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const postRequest = async (url, data = {}) => {
  try {
    const response = await api.post(url, data);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const putRequest = async (url, data = {}) => {
  try {
    const response = await api.put(url, data);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const deleteRequest = async (url) => {
  try {
    const response = await api.delete(url);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export default api;
