# Firebase Authentication Setup Guide

This guide will help you set up Firebase Authentication for phone number verification in your Spendly finance app.

## 🔥 Step 1: Create Firebase Project

### 1.1 Go to Firebase Console
1. Visit [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `spendly-finance-app`
4. Enable Google Analytics (optional)
5. Click "Create project"

### 1.2 Enable Authentication
1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Phone" authentication
5. Add your domain to authorized domains (for production)

## 🔧 Step 2: Get Firebase Configuration

### 2.1 Add Web App
1. In Firebase Console, click the web icon `</>`
2. Enter app nickname: `spendly-web`
3. Check "Also set up Firebase Hosting" (optional)
4. Click "Register app"

### 2.2 Copy Configuration
Copy the Firebase config object that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

## 📱 Step 3: Configure Phone Authentication

### 3.1 Test Phone Numbers (Development)
1. Go to Authentication → Sign-in method → Phone
2. Scroll down to "Phone numbers for testing"
3. Add test numbers with verification codes:
   - Phone: `+1 555-123-4567`
   - Code: `123456`

### 3.2 reCAPTCHA Setup
Firebase automatically handles reCAPTCHA for phone auth. For production:
1. Go to [Google reCAPTCHA](https://www.google.com/recaptcha/)
2. Register your domain
3. Add reCAPTCHA keys to Firebase (optional for enhanced security)

## 🔐 Step 4: Environment Configuration

### 4.1 Create Environment File
Create `client/.env.local` with your Firebase config:

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=AIzaSyC...
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef123456

# Other settings
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
```

### 4.2 Update Production Environment
For Render deployment, add these environment variables in Render dashboard:
- `REACT_APP_FIREBASE_API_KEY`
- `REACT_APP_FIREBASE_AUTH_DOMAIN`
- `REACT_APP_FIREBASE_PROJECT_ID`
- `REACT_APP_FIREBASE_STORAGE_BUCKET`
- `REACT_APP_FIREBASE_MESSAGING_SENDER_ID`
- `REACT_APP_FIREBASE_APP_ID`

## 🚀 Step 5: Testing the Setup

### 5.1 Test Phone Verification
1. Start your app: `npm start` (in client directory)
2. Go to signup page
3. Select "SMS OTP" verification method
4. Enter a test phone number: `+1 555-123-4567`
5. Enter test code: `123456`
6. Verify successful signup

### 5.2 Test with Real Phone Number
1. Use your real phone number with country code
2. You should receive an actual SMS with verification code
3. Enter the received code to complete verification

## 🔒 Step 6: Security Configuration

### 6.1 Authorized Domains
In Firebase Console → Authentication → Settings → Authorized domains:
- Add `localhost` (for development)
- Add your production domain (e.g., `your-app.onrender.com`)

### 6.2 Usage Limits
Firebase has generous free tier limits:
- Phone Auth: 10,000 verifications/month free
- After that: $0.006 per verification

### 6.3 Abuse Prevention
Firebase automatically prevents abuse with:
- Rate limiting per IP
- Device fingerprinting
- reCAPTCHA verification

## 🌐 Step 7: Production Deployment

### 7.1 Domain Configuration
1. Add your production domain to Firebase authorized domains
2. Update CORS settings if needed
3. Test phone verification on production

### 7.2 Monitoring
Monitor usage in Firebase Console:
- Authentication → Usage tab
- Set up billing alerts
- Monitor for unusual activity

## 🛠️ Step 8: Troubleshooting

### Common Issues

#### "Firebase: Error (auth/invalid-app-credential)"
- Check if API key is correct
- Verify project ID matches
- Ensure all environment variables are set

#### "Firebase: Error (auth/unauthorized-domain)"
- Add your domain to authorized domains in Firebase Console
- Include both `localhost:3000` and production domain

#### "Firebase: Error (auth/too-many-requests)"
- You've hit rate limits
- Wait a few minutes before trying again
- Use test phone numbers for development

#### reCAPTCHA Issues
- Ensure reCAPTCHA container exists in DOM
- Check for JavaScript errors in console
- Verify domain is authorized

### Debug Mode
Enable debug logging in development:

```javascript
// In firebase.js
import { connectAuthEmulator } from 'firebase/auth';

if (process.env.NODE_ENV === 'development') {
  // Enable debug logging
  firebase.auth().settings.appVerificationDisabledForTesting = true;
}
```

## 📊 Step 9: Analytics & Monitoring

### 9.1 Firebase Analytics
Track authentication events:
- Sign-up success/failure rates
- Phone verification completion rates
- User retention after phone verification

### 9.2 Custom Events
Add custom analytics in your app:

```javascript
import { getAnalytics, logEvent } from 'firebase/analytics';

const analytics = getAnalytics();
logEvent(analytics, 'phone_verification_started');
logEvent(analytics, 'phone_verification_completed');
```

## 🔄 Step 10: Backup Authentication

### 10.1 Email Fallback
Always provide email authentication as backup:
- Some users may not have phone numbers
- International phone numbers can be tricky
- Email is more universally accessible

### 10.2 Social Login (Optional)
Consider adding Google Sign-In:
- Faster user onboarding
- No phone number required
- Leverages existing Google accounts

## 📝 Best Practices

### Security
- ✅ Always validate phone numbers on backend
- ✅ Store Firebase UID in your database
- ✅ Use Firebase Admin SDK for server-side verification
- ✅ Implement rate limiting on your backend
- ✅ Never trust client-side authentication alone

### User Experience
- ✅ Show clear instructions for phone number format
- ✅ Provide country code selector
- ✅ Handle network errors gracefully
- ✅ Allow users to resend OTP
- ✅ Show countdown timer for resend

### Development
- ✅ Use test phone numbers in development
- ✅ Don't commit Firebase config to public repos
- ✅ Use environment variables for all config
- ✅ Test on multiple devices and browsers
- ✅ Monitor Firebase usage and costs

## 🎯 Next Steps

After Firebase setup:
1. ✅ Test phone verification thoroughly
2. ✅ Deploy to Render with environment variables
3. ✅ Add Firebase UID to user profiles
4. ✅ Implement phone number verification in user settings
5. ✅ Add analytics to track verification success rates
6. ✅ Consider adding social login options
7. ✅ Set up monitoring and alerts for authentication issues

## 💡 Tips

- **Development**: Use test phone numbers to avoid SMS costs
- **Production**: Monitor usage to avoid unexpected charges
- **International**: Test with various country codes
- **Fallback**: Always provide email authentication option
- **Security**: Validate all authentication on your backend server