import React, { useState, useEffect } from 'react';
import { FiMail, FiSmartphone, FiClock, FiRefreshCw, FiCheck, FiX } from 'react-icons/fi';

const OTPVerification = ({ 
  identifier, 
  type = 'email', 
  onVerified, 
  onCancel,
  title = 'Verify Your Account'
}) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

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
      const nextInput = document.getElementById(`otp-${index + 1}`);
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
      const prevInput = document.getElementById(`otp-${index - 1}`);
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
      const response = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier,
          otp: otpCode
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Verification successful!');
        setTimeout(() => {
          onVerified();
        }, 1000);
      } else {
        setError(data.error || 'Invalid verification code');
        // Clear OTP on error
        setOtp(['', '', '', '', '', '']);
        document.getElementById('otp-0')?.focus();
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
      const response = await fetch('/api/otp/resend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier,
          type
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('New verification code sent!');
        setTimeLeft(300);
        setCanResend(false);
        setOtp(['', '', '', '', '', '']);
        document.getElementById('otp-0')?.focus();
      } else {
        setError(data.error || 'Failed to resend code');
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
        {/* Header */}
        <div className="otp-header">
          <div className="otp-icon">
            {type === 'email' ? <FiMail /> : <FiSmartphone />}
          </div>
          <h2 className="otp-title">{title}</h2>
          <p className="otp-subtitle">
            We've sent a 6-digit verification code to
          </p>
          <p className="otp-identifier">{identifier}</p>
        </div>

        {/* OTP Input */}
        <div className="otp-input-section">
          <div className="otp-inputs">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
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
          <div className="otp-timer">
            <FiClock />
            <span>Code expires in {formatTime(timeLeft)}</span>
          </div>
        </div>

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

          <button
            onClick={onCancel}
            className="btn btn-secondary otp-cancel-btn"
          >
            Cancel
          </button>
        </div>

        {/* Security Notice */}
        <div className="otp-security-notice">
          <p>🔒 Never share this code with anyone. We'll never ask for it via phone or email.</p>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;