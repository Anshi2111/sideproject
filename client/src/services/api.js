import axios from 'axios';

// API configuration for different environments
const getApiBaseUrl = () => {
  // If we're on a localtunnel domain, still use local backend via proxy
  if (window.location.hostname.includes('loca.lt')) {
    return '/api'; // Use proxy even on localtunnel
  }
  
  // In production, use environment variable
  if (process.env.NODE_ENV === 'production') {
    return process.env.REACT_APP_API_URL || '/api';
  }
  
  // In local development, use proxy
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

console.log('API Base URL:', API_BASE_URL); // Debug log
console.log('Environment:', process.env.NODE_ENV); // Debug log
console.log('Hostname:', window.location.hostname); // Debug log

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors with detailed messages
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Success:', response.config.method?.toUpperCase(), response.config.url, response.status);
    return response;
  },
  (error) => {
    // Log comprehensive error details for debugging
    console.error('❌ API Error Details:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
      code: error.code,
      timeout: error.config?.timeout,
      timestamp: new Date().toISOString()
    });

    // Create enhanced error object with specific messages
    const enhancedError = {
      ...error,
      userMessage: 'An unexpected error occurred',
      errorCode: 'UNKNOWN_ERROR',
      isRetryable: false
    };

    // Handle network errors with specific messages
    if (!error.response) {
      if (error.code === 'ECONNREFUSED') {
        enhancedError.userMessage = 'Server is not running. Please start the backend server.';
        enhancedError.errorCode = 'SERVER_DOWN';
        enhancedError.isRetryable = true;
      } else if (error.code === 'ENOTFOUND') {
        enhancedError.userMessage = 'Cannot reach server. Check your internet connection.';
        enhancedError.errorCode = 'DNS_ERROR';
        enhancedError.isRetryable = true;
      } else if (error.code === 'ECONNABORTED') {
        enhancedError.userMessage = 'Request timed out. Server is taking too long to respond.';
        enhancedError.errorCode = 'TIMEOUT_ERROR';
        enhancedError.isRetryable = true;
      } else if (error.message.includes('Network Error')) {
        enhancedError.userMessage = 'Network connection failed. Check your internet connection.';
        enhancedError.errorCode = 'NETWORK_ERROR';
        enhancedError.isRetryable = true;
      } else {
        enhancedError.userMessage = `Connection failed: ${error.message}`;
        enhancedError.errorCode = 'CONNECTION_ERROR';
        enhancedError.isRetryable = true;
      }
      
      console.error('🔌 Network Error:', enhancedError.userMessage);
      return Promise.reject(enhancedError);
    }

    // Handle HTTP status errors with specific messages
    const status = error.response.status;
    const serverError = error.response.data?.error;
    const serverCode = error.response.data?.code;

    if (status === 400) {
      enhancedError.userMessage = serverError || 'Invalid request. Please check your input.';
      enhancedError.errorCode = serverCode || 'VALIDATION_ERROR';
    } else if (status === 401) {
      enhancedError.userMessage = serverError || 'Authentication failed. Please login again.';
      enhancedError.errorCode = serverCode || 'AUTH_ERROR';
      
      // Handle authentication errors
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/signup')) {
        console.log('🔐 Authentication failed - redirecting to login');
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
        window.location.href = '/login';
      }
    } else if (status === 403) {
      enhancedError.userMessage = serverError || 'Access denied. You do not have permission.';
      enhancedError.errorCode = serverCode || 'PERMISSION_ERROR';
    } else if (status === 404) {
      enhancedError.userMessage = serverError || 'Resource not found.';
      enhancedError.errorCode = serverCode || 'NOT_FOUND_ERROR';
    } else if (status === 409) {
      enhancedError.userMessage = serverError || 'Conflict. Resource already exists.';
      enhancedError.errorCode = serverCode || 'CONFLICT_ERROR';
    } else if (status === 422) {
      enhancedError.userMessage = serverError || 'Validation failed. Please check your input.';
      enhancedError.errorCode = serverCode || 'VALIDATION_ERROR';
    } else if (status === 429) {
      enhancedError.userMessage = 'Too many requests. Please wait and try again.';
      enhancedError.errorCode = 'RATE_LIMIT_ERROR';
      enhancedError.isRetryable = true;
    } else if (status >= 500) {
      enhancedError.userMessage = serverError || 'Server error. Please try again later.';
      enhancedError.errorCode = serverCode || 'SERVER_ERROR';
      enhancedError.isRetryable = true;
      console.error('🚨 Server Error:', error.response.data);
    } else {
      enhancedError.userMessage = serverError || `HTTP ${status}: ${error.response.statusText}`;
      enhancedError.errorCode = serverCode || `HTTP_${status}_ERROR`;
    }

    console.error(`🔥 ${status} Error:`, enhancedError.userMessage);
    return Promise.reject(enhancedError);
  }
);

// API service methods
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: (email, password, termsAccepted) => api.post('/auth/signup', { email, password, termsAccepted }),
  verify: () => api.get('/auth/verify'),
};

export const budgetService = {
  getOverview: () => api.get('/budget/overview'),
  updateSalary: (salary) => api.put('/budget/salary', { salary }),
  getCategories: () => api.get('/budget/categories'),
  createCategory: (categoryData) => api.post('/budget/categories', categoryData),
  updateCategory: (id, categoryData) => api.put(`/budget/categories/${id}`, categoryData),
  deleteCategory: (id) => api.delete(`/budget/categories/${id}`),
  clearAllCategories: () => api.delete('/budget/categories'),
  resetMonthly: () => api.post('/budget/reset-monthly'),
  completeOnboarding: (onboardingData) => api.post('/budget/onboarding-complete', onboardingData),
};

export const transactionService = {
  getTransactions: (params = {}) => api.get('/transactions', { params }),
  createTransaction: (transactionData) => api.post('/transactions', transactionData),
  getTransaction: (id) => api.get(`/transactions/${id}`),
  deleteTransaction: (id) => api.delete(`/transactions/${id}`),
  getAnalytics: (year, month) => api.get('/transactions/analytics/monthly', { 
    params: { year, month } 
  }),
};

export const upiService = {
  generateLink: (paymentData) => api.post('/upi/generate-link', paymentData),
  parseQR: (qrData) => api.post('/upi/parse-qr', { qrData }),
  getApps: () => api.get('/upi/apps'),
};

export const onboardingService = {
  getStatus: () => api.get('/onboarding/status'),
  complete: (onboardingData) => api.post('/onboarding/complete', onboardingData),
};

export const savingsService = {
  getGoals: () => api.get('/savings/goals'),
  createGoal: (goalData) => api.post('/savings/goals', goalData),
  updateGoal: (goalId, goalData) => api.put(`/savings/goals/${goalId}`, goalData),
  deleteGoal: (goalId) => api.delete(`/savings/goals/${goalId}`),
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;