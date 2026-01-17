# OTP Setup Guide

This guide will help you set up OTP (One-Time Password) verification for your finance app using email and SMS.

## 📧 Email OTP Setup (Gmail)

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account settings
2. Navigate to Security → 2-Step Verification
3. Enable 2-Step Verification if not already enabled

### Step 2: Generate App Password
1. In Google Account settings, go to Security
2. Under "2-Step Verification", click on "App passwords"
3. Select "Mail" and "Other (custom name)"
4. Enter "Spendly Finance App" as the name
5. Copy the generated 16-character password

### Step 3: Update Environment Variables
Add these to your `server/.env` file:

```env
# Email Configuration (for OTP)
EMAIL_USER=your-gmail@gmail.com
EMAIL_APP_PASSWORD=your-16-char-app-password
```

## 📱 SMS OTP Setup (Twilio - Optional)

### Step 1: Create Twilio Account
1. Sign up at https://www.twilio.com
2. Verify your phone number
3. Get $15 free trial credit

### Step 2: Get Credentials
1. From Twilio Console Dashboard, copy:
   - Account SID
   - Auth Token
2. Get a Twilio phone number from Console → Phone Numbers

### Step 3: Update Environment Variables
Add these to your `server/.env` file:

```env
# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890
```

## 🚀 Testing the Setup

### Test Email OTP
1. Start your server: `npm start` (in server directory)
2. Go to signup page
3. Fill in email and password
4. Select "Email OTP" method
5. Click "Send Verification Code"
6. Check your email for the 6-digit code
7. Enter the code to complete signup

### Test SMS OTP (if configured)
1. Follow same steps but select "SMS OTP"
2. Make sure your phone number is in international format (+1234567890)
3. You should receive SMS with verification code

## 🔧 Troubleshooting

### Email Issues
- **"Authentication failed"**: Check if 2FA is enabled and app password is correct
- **"Email not sent"**: Verify EMAIL_USER and EMAIL_APP_PASSWORD in .env
- **Gmail blocking**: Make sure you're using app password, not regular password

### SMS Issues
- **"SMS service not configured"**: Add Twilio credentials to .env
- **"Invalid phone number"**: Use international format (+country code + number)
- **"Insufficient funds"**: Check Twilio account balance

### General Issues
- **OTP expired**: Codes expire in 5 minutes, request a new one
- **Invalid OTP**: Make sure you're entering the complete 6-digit code
- **Server errors**: Check server console for detailed error messages

## 🔒 Security Features

- **Time-based expiry**: OTP codes expire in 5 minutes
- **Attempt limiting**: Maximum 3 attempts per OTP
- **Rate limiting**: Prevents spam OTP requests
- **Secure storage**: OTPs stored temporarily in memory (use Redis in production)
- **Email templates**: Professional, branded email design
- **Input validation**: Validates email/phone format before sending

## 📝 Production Recommendations

1. **Use Redis**: Replace in-memory OTP storage with Redis for scalability
2. **Rate limiting**: Implement IP-based rate limiting for OTP requests
3. **Monitoring**: Add logging and monitoring for OTP success/failure rates
4. **Backup methods**: Provide alternative verification methods
5. **Compliance**: Ensure SMS/email content complies with regulations

## 🎯 Next Steps

After setting up OTP:
1. Test both email and SMS verification
2. Customize email templates with your branding
3. Add rate limiting for production use
4. Consider adding backup verification methods
5. Monitor OTP delivery success rates

## 💡 Tips

- **Development**: Use email OTP for testing (free)
- **Production**: Consider both email and SMS for better user experience
- **International**: SMS costs vary by country, budget accordingly
- **Fallback**: Always provide email OTP as fallback option
- **UX**: Show clear instructions and error messages to users