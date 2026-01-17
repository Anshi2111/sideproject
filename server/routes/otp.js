const express = require('express');
const otpService = require('../services/otpService');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Validation middleware
const validateOTPRequest = [
  body('identifier')
    .notEmpty()
    .withMessage('Email or phone number is required')
    .custom((value) => {
      // Check if it's email or phone
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneRegex = /^\+?[1-9]\d{1,14}$/; // Basic international phone format
      
      if (!emailRegex.test(value) && !phoneRegex.test(value)) {
        throw new Error('Must be a valid email or phone number');
      }
      return true;
    }),
  body('type')
    .isIn(['email', 'sms'])
    .withMessage('Type must be either email or sms')
];

const validateOTPVerification = [
  body('identifier').notEmpty().withMessage('Identifier is required'),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('OTP must be a 6-digit number')
];

// Send OTP
router.post('/send', validateOTPRequest, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { identifier, type } = req.body;
    
    // Generate OTP
    const otp = otpService.generateOTP();
    
    // Store OTP
    otpService.storeOTP(identifier, otp, type);
    
    let sendResult;
    
    if (type === 'email') {
      sendResult = await otpService.sendEmailOTP(identifier, otp);
    } else if (type === 'sms') {
      sendResult = await otpService.sendSMSOTP(identifier, otp);
    }
    
    if (!sendResult.success) {
      return res.status(500).json({
        error: sendResult.error || 'Failed to send OTP'
      });
    }
    
    res.json({
      success: true,
      message: `OTP sent successfully to ${identifier}`,
      expiresIn: 300 // 5 minutes in seconds
    });
    
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      error: 'Failed to send OTP'
    });
  }
});

// Verify OTP
router.post('/verify', validateOTPVerification, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { identifier, otp } = req.body;
    
    const verificationResult = otpService.verifyOTP(identifier, otp);
    
    if (!verificationResult.success) {
      return res.status(400).json({
        error: verificationResult.error
      });
    }
    
    res.json({
      success: true,
      message: 'OTP verified successfully'
    });
    
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      error: 'Failed to verify OTP'
    });
  }
});

// Resend OTP
router.post('/resend', validateOTPRequest, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { identifier, type } = req.body;
    
    // Clear existing OTP
    otpService.clearOTP(identifier);
    
    // Generate new OTP
    const otp = otpService.generateOTP();
    
    // Store new OTP
    otpService.storeOTP(identifier, otp, type);
    
    let sendResult;
    
    if (type === 'email') {
      sendResult = await otpService.sendEmailOTP(identifier, otp);
    } else if (type === 'sms') {
      sendResult = await otpService.sendSMSOTP(identifier, otp);
    }
    
    if (!sendResult.success) {
      return res.status(500).json({
        error: sendResult.error || 'Failed to resend OTP'
      });
    }
    
    res.json({
      success: true,
      message: `New OTP sent successfully to ${identifier}`,
      expiresIn: 300
    });
    
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      error: 'Failed to resend OTP'
    });
  }
});

// Get OTP status (for debugging - remove in production)
router.get('/status/:identifier', (req, res) => {
  const { identifier } = req.params;
  const status = otpService.getOTPStatus(identifier);
  
  res.json({
    status: status || 'No active OTP'
  });
});

module.exports = router;