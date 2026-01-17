import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is authenticated on app load
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Set token in API headers
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Verify token with backend
      const response = await api.get('/auth/verify');
      setUser(response.data.user);
    } catch (error) {
      console.error('Auth check failed:', error);
      // Clear invalid token
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      console.log('🔐 Login attempt for:', email);
      
      const response = await api.post('/auth/login', {
        email,
        password
      });

      const { token, user: userData } = response.data;
      console.log('✅ Login successful for user:', userData.email);

      // Store token
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser(userData);
      toast.success('Login successful!');
      
      return { success: true };
    } catch (error) {
      console.error('❌ Login error:', error);
      
      // Use enhanced error message from API interceptor
      const errorMessage = error.userMessage || error.response?.data?.error || 'Login failed';
      const errorCode = error.errorCode || error.response?.data?.code || 'LOGIN_ERROR';
      
      // Show specific error messages
      if (errorCode === 'INVALID_CREDENTIALS') {
        toast.error('Invalid email or password. Please check your credentials.');
      } else if (errorCode === 'VALIDATION_ERROR') {
        toast.error('Please enter a valid email and password.');
      } else if (errorCode === 'SERVER_DOWN') {
        toast.error('Server is not running. Please contact support.');
      } else if (errorCode === 'NETWORK_ERROR') {
        toast.error('Network connection failed. Please check your internet connection.');
      } else if (errorCode === 'TIMEOUT_ERROR') {
        toast.error('Login request timed out. Please try again.');
      } else {
        toast.error(errorMessage);
      }
      
      return { 
        success: false, 
        error: errorMessage,
        code: errorCode
      };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email, password, termsAccepted, firebaseData = null) => {
    try {
      setLoading(true);
      console.log('📝 Signup attempt for:', email, 'Terms accepted:', termsAccepted);

      if (!termsAccepted) {
        const errorMsg = 'You must accept the terms and conditions to create an account';
        toast.error(errorMsg);
        return { success: false, error: errorMsg, code: 'TERMS_NOT_ACCEPTED' };
      }

      const requestBody = {
        email,
        password,
        termsAccepted: true
      };

      // Add Firebase data if provided
      if (firebaseData) {
        requestBody.firebaseUid = firebaseData.firebaseUid;
        requestBody.phoneNumber = firebaseData.phoneNumber;
        requestBody.firebaseToken = firebaseData.firebaseToken;
        console.log('🔥 Including Firebase data in signup');
      }

      console.log('🚀 Making API call to /auth/signup');
      const response = await api.post('/auth/signup', requestBody);

      console.log('✅ Signup successful:', response.data);
      const { token, user: userData } = response.data;

      // Store token
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser(userData);
      toast.success('Account created successfully! Welcome to your personal finance app.');
      
      return { success: true };
    } catch (error) {
      console.error('❌ Signup error:', error);
      
      // Use enhanced error message from API interceptor
      const errorMessage = error.userMessage || error.response?.data?.error || 'Signup failed';
      const errorCode = error.errorCode || error.response?.data?.code || 'SIGNUP_ERROR';
      
      // Show specific error messages
      if (errorCode === 'EMAIL_EXISTS') {
        toast.error('This email is already registered. Please use a different email or try logging in.');
      } else if (errorCode === 'VALIDATION_ERROR') {
        toast.error('Please enter a valid email and password (minimum 8 characters).');
      } else if (errorCode === 'TERMS_NOT_ACCEPTED') {
        toast.error('You must accept the terms and conditions to create an account.');
      } else if (errorCode === 'SERVER_DOWN') {
        toast.error('Server is not running. Please contact support.');
      } else if (errorCode === 'NETWORK_ERROR') {
        toast.error('Network connection failed. Please check your internet connection.');
      } else if (errorCode === 'TIMEOUT_ERROR') {
        toast.error('Signup request timed out. Please try again.');
      } else {
        toast.error(errorMessage);
      }
      
      return { 
        success: false, 
        error: errorMessage,
        code: errorCode
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    try {
      // Clear token
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      
      setUser(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  const updateUser = (userData) => {
    setUser(prevUser => ({
      ...prevUser,
      ...userData
    }));
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    updateUser,
    checkAuthStatus
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};