const nodemailer = require('nodemailer');
const crypto = require('crypto');

class OTPService {
  constructor() {
    this.otpStore = new Map(); // In production, use Redis or database
    this.otpExpiry = 5 * 60 * 1000; // 5 minutes
    
    // Email transporter setup (using Gmail as example)
    this.emailTransporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER, // Your Gmail
        pass: process.env.EMAIL_APP_PASSWORD // Gmail App Password
      }
    });
  }

  // Generate 6-digit OTP
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Store OTP with expiry
  storeOTP(identifier, otp, type = 'email') {
    const expiryTime = Date.now() + this.otpExpiry;
    this.otpStore.set(identifier, {
      otp,
      type,
      expiryTime,
      attempts: 0,
      maxAttempts: 3
    });
    
    // Auto cleanup after expiry
    setTimeout(() => {
      this.otpStore.delete(identifier);
    }, this.otpExpiry);
  }

  // Verify OTP
  verifyOTP(identifier, providedOTP) {
    const otpData = this.otpStore.get(identifier);
    
    if (!otpData) {
      return { success: false, error: 'OTP not found or expired' };
    }
    
    if (Date.now() > otpData.expiryTime) {
      this.otpStore.delete(identifier);
      return { success: false, error: 'OTP has expired' };
    }
    
    if (otpData.attempts >= otpData.maxAttempts) {
      this.otpStore.delete(identifier);
      return { success: false, error: 'Maximum attempts exceeded' };
    }
    
    otpData.attempts++;
    
    if (otpData.otp !== providedOTP) {
      return { 
        success: false, 
        error: `Invalid OTP. ${otpData.maxAttempts - otpData.attempts} attempts remaining` 
      };
    }
    
    // OTP verified successfully
    this.otpStore.delete(identifier);
    return { success: true };
  }

  // Send OTP via Email
  async sendEmailOTP(email, otp) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Spendly - Your Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #4f46e5; margin: 0;">Spendly</h1>
              <p style="color: #64748b; margin: 5px 0;">Personal Finance & Budgeting</p>
            </div>
            
            <div style="background: #f8fafc; border-radius: 12px; padding: 30px; text-align: center;">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Verification Code</h2>
              <p style="color: #64748b; margin-bottom: 30px;">
                Enter this code to complete your account verification:
              </p>
              
              <div style="background: white; border: 2px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0; display: inline-block;">
                <span style="font-size: 32px; font-weight: bold; color: #4f46e5; letter-spacing: 8px;">${otp}</span>
              </div>
              
              <p style="color: #ef4444; font-size: 14px; margin-top: 20px;">
                ⏰ This code expires in 5 minutes
              </p>
            </div>
            
            <div style="margin-top: 30px; padding: 20px; background: #fef2f2; border-radius: 8px; border-left: 4px solid #ef4444;">
              <h3 style="color: #dc2626; margin: 0 0 10px 0;">🔒 Security Notice</h3>
              <p style="color: #7f1d1d; font-size: 14px; margin: 0;">
                Never share this code with anyone. Spendly will never ask for your verification code via phone or email.
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; color: #94a3b8; font-size: 12px;">
              <p>If you didn't request this code, please ignore this email.</p>
              <p>© 2024 Spendly - Secure Personal Finance Management</p>
            </div>
          </div>
        `
      };

      await this.emailTransporter.sendMail(mailOptions);
      return { success: true };
    } catch (error) {
      console.error('Email OTP send error:', error);
      return { success: false, error: 'Failed to send email OTP' };
    }
  }

  // Send OTP via SMS (using Twilio)
  async sendSMSOTP(phoneNumber, otp) {
    try {
      // Note: You'll need to set up Twilio account and get credentials
      if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
        return { success: false, error: 'SMS service not configured' };
      }

      const twilio = require('twilio');
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      
      await client.messages.create({
        body: `Spendly Verification Code: ${otp}\n\nThis code expires in 5 minutes. Never share this code with anyone.\n\n- Spendly Security Team`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });

      return { success: true };
    } catch (error) {
      console.error('SMS OTP send error:', error);
      return { success: false, error: 'Failed to send SMS OTP' };
    }
  }

  // Get OTP status (for debugging)
  getOTPStatus(identifier) {
    const otpData = this.otpStore.get(identifier);
    if (!otpData) return null;
    
    return {
      hasOTP: true,
      expiresIn: Math.max(0, otpData.expiryTime - Date.now()),
      attempts: otpData.attempts,
      maxAttempts: otpData.maxAttempts
    };
  }

  // Clear OTP (for cleanup)
  clearOTP(identifier) {
    return this.otpStore.delete(identifier);
  }
}

module.exports = new OTPService();