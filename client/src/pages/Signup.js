import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import FirebaseOTPVerification from '../components/FirebaseOTPVerification';
import firebaseAuth from '../services/firebaseAuth';
import { FiMail, FiLock, FiEye, FiEyeOff, FiCheck, FiSmartphone } from 'react-icons/fi';

const Signup = () => {
  const navigate = useNavigate();
  const { signup, loading } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    termsAccepted: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [showFirebaseOTP, setShowFirebaseOTP] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState('email');
  const [pendingSignupData, setPendingSignupData] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Phone number validation for SMS verification
    if (verificationMethod === 'sms') {
      if (!formData.phoneNumber) {
        newErrors.phoneNumber = 'Phone number is required for SMS verification';
      } else if (!/^\+?[1-9]\d{1,14}$/.test(formData.phoneNumber.replace(/\s/g, ''))) {
        newErrors.phoneNumber = 'Please enter a valid phone number with country code';
      }
    }

    if (!formData.termsAccepted) {
      newErrors.termsAccepted = 'You must accept the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form submitted!', { formData }); // Debug log
    
    if (!validateForm()) {
      console.log('Form validation failed'); // Debug log
      return;
    }

    // Store signup data
    setPendingSignupData({
      email: formData.email,
      password: formData.password,
      phoneNumber: formData.phoneNumber,
      termsAccepted: formData.termsAccepted
    });

    if (verificationMethod === 'sms' && firebaseAuth.isAvailable()) {
      // Show Firebase phone verification
      setShowFirebaseOTP(true);
    } else {
      // For email verification or when Firebase not available, proceed with regular signup
      await handleEmailSignup();
    }
  };

  const handleEmailSignup = async () => {
    if (!pendingSignupData) return;

    console.log('Email signup, proceeding...'); // Debug log
    const result = await signup(
      pendingSignupData.email, 
      pendingSignupData.password, 
      pendingSignupData.termsAccepted
    );
    
    console.log('Signup result:', result); // Debug log
    if (result.success) {
      navigate('/dashboard');
    }
  };

  const handleFirebaseOTPVerified = async (firebaseResult) => {
    if (!pendingSignupData) return;

    console.log('Firebase OTP verified, proceeding with signup...', firebaseResult);
    
    // Create user in our backend with Firebase UID
    const result = await signup(
      pendingSignupData.email, 
      pendingSignupData.password, 
      pendingSignupData.termsAccepted,
      {
        firebaseUid: firebaseResult.user.uid,
        phoneNumber: firebaseResult.user.phoneNumber,
        firebaseToken: firebaseResult.firebaseToken
      }
    );
    
    console.log('Signup result:', result);
    if (result.success) {
      navigate('/dashboard');
    }
  };

  const handleFirebaseOTPCancel = () => {
    setShowFirebaseOTP(false);
    setPendingSignupData(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mb-4">
            <span className="text-white font-bold text-2xl">₹</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Create your account</h2>
          <p className="mt-2 text-gray-600">Start managing your finances safely</p>
        </div>

        {/* Signup Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className={`block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.email ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiLock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className={`block w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.password ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Create a password (min 8 characters)"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <FiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <FiEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiLock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`block w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <FiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <FiEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Phone Number Field - Show only for SMS verification */}
            {verificationMethod === 'sms' && (
              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiSmartphone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    autoComplete="tel"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.phoneNumber ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="+91 9876543210"
                  />
                </div>
                {errors.phoneNumber && (
                  <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Include country code (e.g., +91 for India)
                </p>
              </div>
            )}

            {/* Verification Method Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Verification Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVerificationMethod('email')}
                  className={`flex items-center justify-center gap-2 p-3 border rounded-lg transition-colors ${
                    verificationMethod === 'email'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <FiMail className="w-4 h-4" />
                  <span className="text-sm font-medium">Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVerificationMethod('sms')}
                  disabled={!firebaseAuth.isAvailable()}
                  className={`flex items-center justify-center gap-2 p-3 border rounded-lg transition-colors ${
                    verificationMethod === 'sms'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 hover:border-gray-400'
                  } ${!firebaseAuth.isAvailable() ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <FiSmartphone className="w-4 h-4" />
                  <span className="text-sm font-medium">SMS OTP</span>
                </button>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                {verificationMethod === 'email' 
                  ? 'We\'ll create your account with email verification'
                  : firebaseAuth.isAvailable()
                    ? 'We\'ll send a verification code to your phone number'
                    : 'SMS verification not available (Firebase not configured)'
                }
              </p>
            </div>

            {/* General Error */}
            {errors.general && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}
          </div>

          {/* Terms and Conditions */}
          <div className="bg-gray-50 p-4 rounded-lg border">
            <div className="flex items-start space-x-3">
              <div className="flex items-center h-5">
                <input
                  id="termsAccepted"
                  name="termsAccepted"
                  type="checkbox"
                  checked={formData.termsAccepted}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
              </div>
              <div className="text-sm">
                <label htmlFor="termsAccepted" className="font-medium text-gray-900 cursor-pointer">
                  I accept the terms and conditions
                </label>
                <div className="mt-2 text-xs text-gray-600 space-y-1">
                  <p><strong>🔒 NON-CUSTODIAL FINANCE APP - LEGAL DISCLAIMER:</strong></p>
                  <p>• This app does NOT store your bank credentials or UPI PIN</p>
                  <p>• This app does NOT access, hold, or move your money</p>
                  <p>• This app ONLY initiates payments via external UPI apps (PhonePe, Google Pay, etc.)</p>
                  <p>• All balances shown are virtual for tracking purposes only</p>
                  <p>• You are solely responsible for all financial decisions and transactions</p>
                  <p>• This app is not liable for any financial losses or unauthorized transactions</p>
                  <p>• All payments are processed by your chosen UPI app, not by this application</p>
                  <p>• By using this app, you acknowledge it complies with Indian banking and UPI regulations</p>
                </div>
              </div>
            </div>
            {errors.termsAccepted && (
              <p className="mt-2 text-sm text-red-600">{errors.termsAccepted}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Creating account...
              </div>
            ) : (
              <div className="flex items-center">
                <FiCheck className="w-4 h-4 mr-2" />
                Send Verification Code →
              </div>
            )}
          </button>

          {/* Login link */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </form>
      </div>

      {/* Firebase OTP Verification Modal */}
      {showFirebaseOTP && (
        <FirebaseOTPVerification
          phoneNumber={formData.phoneNumber}
          onVerified={handleFirebaseOTPVerified}
          onCancel={handleFirebaseOTPCancel}
          title="Verify Your Phone Number"
        />
      )}
    </div>
  );
};

export default Signup;