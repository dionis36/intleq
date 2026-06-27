import axios from 'axios';

// The base instance targeting our local FastAPI backend
const apiClient = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Automatically injects the JWT Bearer token into every request if it exists
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Catches 401 Unauthorized errors globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // If the backend rejects the token (e.g., expired), purge it instantly
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('access_token');
      // A full app redirect could happen here, but we let the AuthContext handle state
    }
    return Promise.reject(error);
  }
);

export default apiClient;
