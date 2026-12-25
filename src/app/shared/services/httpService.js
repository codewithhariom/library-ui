import { clearAuth, getAuth, setAccessToken } from "app/auth/hooks/useAuth";
import axios from "axios";
const baseUrl= process.env.REACT_APP_API_BASE_URL || "http://localhost:8000/api";
const api = axios.create({
  baseURL: baseUrl,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor: attach token
api.interceptors.request.use(
  (config) => {
    const { accessToken } = getAuth();
    if (accessToken) {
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

    if (error.response?.status === 401 && !originalRequest._isRetry && !originalRequest.url.startsWith("/auth/login") && !originalRequest.url.startsWith("/auth/logout") && localStorage.getItem("refreshToken")) {
      originalRequest._isRetry = true;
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

      isRefreshing = true;

      try {
        // Use a separate axios instance to avoid interceptor recursion
        const newAccessToken = await restoreSession();
        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearAuth();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response) {
      return Promise.reject({
        status: error.response.status,
        message: error.response.data?.message || error.response.data?.msg || error.response.data?.error || "Request failed",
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
    return await api.post(url, data);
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

let restoration;

export function restoreSession() {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return Promise.resolve(null);
  if (!restoration) {
    restoration = axios.post(`${baseUrl}/auth/refresh`, { refreshToken })
      .then(({ data }) => {
        if (localStorage.getItem("refreshToken") !== refreshToken) {
          throw new Error("Session changed");
        }
        setAccessToken(data.token);
        return data.token;
      })
      .finally(() => { restoration = undefined; });
  }
  return restoration;
}
