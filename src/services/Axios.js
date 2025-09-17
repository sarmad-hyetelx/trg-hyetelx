import axios from 'axios';
import { loginSuccess, logout } from 'features/authentication/authSlice';
import { store } from 'store';
import { toast } from 'react-toastify';

const axiosInstance = axios.create({
  baseURL: 'https://trgtest.devspection.com/api/',
  withCredentials: true,
});

axiosInstance.interceptors.request.use(config => {
  config.headers = config.headers || {};

  // Only set Content-Type for non-FormData
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = config.headers['Content-Type'] || 'application/json';
  }

  // Auth token logic
  const token = store.getState()?.auth?.tokens?.access;
  const isAuthRequest = config.url?.includes('/login') || config.url?.includes('/auth/refresh');

  if (token && !isAuthRequest) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
}, error => Promise.reject(error));


axiosInstance.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;
    const status = error?.response?.status;
    if (status === 500) {
      toast.error('Internal Server Error. Please try again later.');
    } else if (status === 404) {
      toast.error('Resource not found.');
    } else if (status === 403) {
      toast.error('Forbidden: You do not have permission.');
    } else if (status === 400) {
      toast.error(error?.response?.data?.message || 'Bad Request.');
    } else if (status !== 401) {
      toast.error(error?.response?.data?.message || 'Something went wrong.');
    }

    // === Token Refresh Logic ===
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = store.getState()?.auth?.tokens?.refresh;
        const response = await axios.post(
          'https://trgtest.devspection.com/api/auth/refresh/',
          { refreshToken }
        );

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        store.dispatch(loginSuccess({
          tokens: {
            access: accessToken,
            refresh: newRefreshToken
          },
          user: store.getState().auth.user,
        }));

        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        store.dispatch(logout());
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error); // Prevent crash by gracefully rejecting
  }
);

export default axiosInstance;
