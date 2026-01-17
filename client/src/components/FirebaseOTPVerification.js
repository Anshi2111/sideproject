import React, { useState, useEffect } from 'react';
import { FiSmartphone, FiClock, FiRefreshCw, FiCheck, FiX } from 'react-icons/fi';
import firebaseAuth from '../services/firebaseAuth';

const FirebaseOTPVerification = ({ 
  phoneNumber, 
  onVerified, 
  onCancel,
  title = 'Verify Your Phone Number'
}) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timeLeft, setTimeLeft] = useState(60); // 1 minute for resend
  const [canResend, setCanResend] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  // Send initial OTP when component mounts
  useEffect(() => {
    sendInitialOTP();
    return () => {
      // Cleanup Firebase auth service
      firebaseAuth.cleanup();
    };
  }, []);

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0 && otpSent) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setCanResend(true);
    }
  }, [timeLeft, otpSent]);

  // Send initial OTP
  const sendInitialOTP = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await firebaseAuth.sendPhoneOTP(phoneNumber);
      
      if (result.success) {
        setOtpSent(true);
        setSuccess('OTP sent successfully!');
        setTimeLeft(60);
        setCanResend(false);
      } else {
        setError(result.error);
      }
    } catch (error) {
      console.error('Error sending initial OTP:', error);
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle OTP input
  const handleOTPChange = (index, value) => {
    if (value.length > 1) return; // Prevent multiple characters
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`firebase-otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }

    // Auto-submit when all fields are filled
    if (newOtp.every(digit => digit !== '') && newOtp.join('').length === 6) {
      handleVerifyOTP(newOtp.join(''));
    }
  };

  // Handle backspace
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`firebase-otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  // Verify OTP
  const handleVerifyOTP = async (otpCode = otp.join('')) => {
    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await firebaseAuth.verifyPhoneOTP(otpCode);

      if (result.success) {
        setSuccess('Phone number verified successfully!');
        setTimeout(() => {
          onVerified(result);
        }, 1000);
      } else {
        setError(result.error);
        // Clear OTP on error
        setOtp(['', '', '', '', '', '']);
        document.getElementById('firebase-otp-0')?.focus();
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setResending(true);
    setError('');
    setSuccess('');

    try {
      const result = await firebaseAuth.sendPhoneOTP(phoneNumber);

      if (result.success) {
        setSuccess('New verification code sent!');
        setTimeLeft(60);
        setCanResend(false);
        setOtp(['', '', '', '', '', '']);
        document.getElementById('firebase-otp-0')?.focus();
      } else {
        setError(result.error);
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      setError('Failed to resend code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="otp-verification-overlay">
      <div className="otp-verification-container">
        {/* reCAPTCHA container (invisible) */}
        <div id="recaptcha-container"></div>
        
        {/* Header */}
        <div className="otp-header">
          <div className="otp-icon">
            <FiSmartphone />
          </div>
          <h2 className="otp-title">{title}</h2>
          <p className="otp-subtitle">
            We've sent a 6-digit verification code to
          </p>
          <p className="otp-identifier">{phoneNumber}</p>
        </div>

        {/* Loading state for initial OTP send */}
        {loading && !otpSent && (
          <div className="otp-loading">
            <div className="spinner"></div>
            <p>Sending verification code...</p>
          </div>
        )}

        {/* OTP Input - only show when OTP is sent */}
        {otpSent && (
          <div className="otp-input-section">
            <div className="otp-inputs">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`firebase-otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleOTPChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className={`otp-input ${error ? 'error' : ''} ${success ? 'success' : ''}`}
                  disabled={loading}
                  autoFocus={index === 0}
                />
              ))}
            </div>

            {/* Timer */}
            {!canResend && (
              <div className="otp-timer">
                <FiClock />
                <span>Resend available in {formatTime(timeLeft)}</span>
              </div>
            )}
          </div>
        )}

        {/* Messages */}
        {error && (
          <div className="otp-message error">
            <FiX />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="otp-message success">
            <FiCheck />
            <span>{success}</span>
          </div>
        )}

        {/* Actions */}
        {otpSent && (
          <div className="otp-actions">
            <button
              onClick={() => handleVerifyOTP()}
              disabled={loading || otp.join('').length !== 6}
              className="btn btn-primary otp-verify-btn"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Verifying...
                </>
              ) : (
                <>
                  <FiCheck />
                  Verify Code
                </>
              )}
            </button>

            <div className="otp-resend-section">
              <p>Didn't receive the code?</p>
              <button
                onClick={handleResendOTP}
                disabled={!canResend || resending}
                className="btn btn-secondary otp-resend-btn"
              >
                {resending ? (
                  <>
                    <div className="spinner"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <FiRefreshCw />
                    Resend Code
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <button
          onClick={onCancel}
          className="btn btn-secondary otp-cancel-btn"
        >
          Cancel
        </button>

        {/* Security Notice */}
        <div className="otp-security-notice">
          <p>🔒 Powered by Firebase Auth. Your phone number is securely verified.</p>
        </div>
      </div>
    </div>
  );
};

export default FirebaseOTPVerification;