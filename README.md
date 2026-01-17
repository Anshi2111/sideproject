# 💰 Personal Finance & Budgeting Web App - Spendly

A professional-grade personal finance application built with React and Node.js, featuring smart budgeting, OTP verification, visual insights, and UPI payment integration while maintaining strict non-custodial compliance with Indian banking regulations.

## 🌟 Key Features

### 🔐 **OTP Verification System**
- **Email OTP**: Secure verification via Gmail with professional email templates
- **SMS OTP**: Optional SMS verification via Twilio integration
- **Security Features**: Time-based expiry, attempt limiting, rate limiting
- **User Experience**: Modern OTP input interface with auto-focus and validation

### 📊 **Visual Dashboard with Charts**
- **Interactive Charts**: Pie/Doughnut charts for category allocation, Bar charts for spending comparison
- **Real-time Insights**: Live updates of spending patterns and budget utilization
- **Professional UI**: Clean, modern interface with responsive design

### 🧮 **Smart Budgeting Templates**
- **50-30-20 Rule**: Classic budgeting template (50% needs, 30% wants, 20% savings)
- **Conservative Saver**: For savings-focused users (40% needs, 30% wants, 30% savings)
- **Balanced Lifestyle**: Balanced approach (45% needs, 35% wants, 20% savings)
- **Customizable**: Edit categories and amounts before applying templates

### 🧑‍💼 **Professional Onboarding Wizard**
- **5-Step Setup**: Monthly income, financial goals, fixed expenses, template preferences
- **Goal-Based Recommendations**: Personalized suggestions based on user's main financial goal
- **Seamless Integration**: Automatically sets up budget based on user preferences

### 🤖 **Smart Financial Recommendations**
- **Rule-Based Insights**: Intelligent analysis of spending patterns
- **Proactive Alerts**: Warnings for overspending, suggestions for savings improvement
- **Personalized Tips**: Contextual advice based on user's financial behavior

### 🎯 **Savings Goals Tracking**
- **Goal Creation**: Set savings targets with deadlines and descriptions
- **Progress Visualization**: Progress bars and completion tracking
- **Category Linking**: Connect goals to specific budget categories
- **Status Monitoring**: Track active, completed, and overdue goals

### 🔔 **Smart Alerts & Notifications**
- **Spending Alerts**: Near-limit warnings and overspending notifications
- **Success Celebrations**: Positive reinforcement for good financial habits
- **Contextual Messages**: Specific, actionable feedback instead of generic errors

### 💳 **Secure UPI Payment Integration**
- **Non-Custodial**: App NEVER stores bank details or processes payments
- **UPI Deep Links**: Direct integration with PhonePe, Google Pay, Paytm, BHIM
- **QR Code Support**: Camera-based QR scanning with manual fallback
- **Legal Compliance**: Fully compliant with Indian banking and UPI regulations

## 🛡️ **Security & Compliance**

### **Non-Custodial Architecture**
- ✅ NO bank credential storage
- ✅ NO UPI PIN access
- ✅ NO direct money handling
- ✅ Payment processing via external UPI apps only
- ✅ All balances are virtual for tracking purposes

### **Legal Compliance**
- ✅ Indian banking regulation compliant
- ✅ UPI guidelines adherent
- ✅ Comprehensive legal disclaimers
- ✅ User consent and terms acceptance

## 🚀 **Tech Stack**

### **Frontend**
- **React 18** with modern hooks and context
- **Chart.js + React-ChartJS-2** for data visualization
- **React Router** for navigation
- **React Toastify** for notifications
- **Custom CSS** with responsive design

### **Backend**
- **Node.js + Express** RESTful API
- **SQLite** database with proper indexing
- **bcrypt** for password hashing
- **JWT** for authentication
- **express-validator** for input validation
- **Nodemailer** for email OTP
- **Twilio** for SMS OTP (optional)

### **Development Tools**
- **Nodemon** for development
- **CORS** configuration for cross-origin requests
- **Helmet** for security headers
- **LocalTunnel** for public URL access

## 📱 **Features Overview**

### **Authentication**
- Secure signup with OTP verification
- Email and SMS verification options
- JWT-based authentication
- Enhanced Create Account button with premium styling

### **Dashboard**
- Monthly salary overview with edit capability
- Total allocated, spent, and remaining amounts
- Visual charts (pie chart for allocation, bar chart for spending)
- Smart recommendations based on spending patterns
- Savings goals with progress tracking
- Recent transactions list
- Low balance alerts and overspending warnings

### **Categories Management**
- Create, edit, and delete budget categories
- Color-coded categories with icons
- Allocated amount vs spent tracking
- Quick payment buttons for each category
- Category-wise spending analysis

### **Payment Flow**
- Select category and enter amount
- Choose UPI app (PhonePe, Google Pay, Paytm, BHIM)
- Generate UPI deep link with payment details
- Redirect to external UPI app for payment
- Manual confirmation of payment success
- Transaction recording and balance update

### **Transactions**
- Complete transaction history
- Category-wise filtering
- Date range selection
- Transaction details with UPI information
- Delete transaction capability

### **Onboarding**
- Welcome wizard for new users
- Monthly income setup
- Financial goal selection
- Fixed expenses configuration
- Budget template recommendation
- Automatic category creation

## 🎨 **UX Enhancements**

### **Visual Design**
- **Category Icons**: Contextual icons based on category names
- **Color Coding**: Consistent color scheme across the app
- **Progress Bars**: Visual progress indicators for goals and spending
- **Status Badges**: Clear status indicators (on-track, warning, danger)

### **User Experience**
- **Error Boundary**: Graceful error handling with recovery options
- **Loading States**: Smooth loading indicators
- **Empty States**: Helpful messages when no data is available
- **Responsive Design**: Works on desktop, tablet, and mobile

### **Professional Polish**
- **Tooltips**: Helpful hints and explanations
- **Confirmation Dialogs**: Prevent accidental actions
- **Success Feedback**: Positive reinforcement for completed actions
- **Contextual Help**: Inline guidance and tips

## 🏃‍♂️ **Quick Start**

### **Prerequisites**
- Node.js 16+ and npm
- Git
- Gmail account (for email OTP)
- Twilio account (optional, for SMS OTP)

### **Installation**
```bash
# Clone the repository
git clone https://github.com/Anshi2111/Primeee.git
cd Primeee

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### **Environment Configuration**

#### **Backend (.env in server directory)**
```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development

# Email Configuration (for OTP)
EMAIL_USER=your-gmail@gmail.com
EMAIL_APP_PASSWORD=your-gmail-app-password

# SMS Configuration (Twilio - Optional)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890
```

#### **Frontend (.env.local in client directory)**
```env
DANGEROUSLY_DISABLE_HOST_CHECK=true
REACT_APP_API_URL=/api
GENERATE_SOURCEMAP=false
```

### **Development Setup**
```bash
# Start backend server (from server directory)
npm start

# Start frontend (from client directory)
npm start

# For public access, start LocalTunnel (from root directory)
lt --port 3000
```

## 🔐 **OTP Setup Guide**

### **Email OTP (Gmail)**
1. Enable 2-Factor Authentication in Google Account
2. Generate App Password for "Mail" application
3. Add EMAIL_USER and EMAIL_APP_PASSWORD to server/.env
4. Test signup with email verification

### **SMS OTP (Twilio - Optional)**
1. Create Twilio account and get $15 free credit
2. Get Account SID, Auth Token, and phone number
3. Add Twilio credentials to server/.env
4. Test signup with SMS verification

For detailed setup instructions, see `OTP_SETUP_GUIDE.md`

## 🌐 **Access URLs**

- **Local Development**: http://localhost:3000
- **Network Access**: http://[your-ip]:3000
- **Public URL**: https://[random-subdomain].loca.lt (via LocalTunnel)

## 📊 **Database Schema**

### **Core Tables**
- `users` - User accounts and authentication
- `categories` - Budget categories with allocation
- `transactions` - Payment history and records
- `budget_resets` - Monthly budget reset tracking

### **New Feature Tables**
- `savings_goals` - User savings goals and progress
- `user_onboarding` - Onboarding completion status

## 🔧 **API Endpoints**

### **Authentication**
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Token verification

### **OTP Verification**
- `POST /api/otp/send` - Send OTP via email/SMS
- `POST /api/otp/verify` - Verify OTP code
- `POST /api/otp/resend` - Resend OTP

### **Budget Management**
- `GET /api/budget/overview` - Dashboard data
- `PUT /api/budget/salary` - Update monthly salary
- `GET /api/budget/categories` - Get categories
- `POST /api/budget/categories` - Create category
- `PUT /api/budget/categories/:id` - Update category
- `DELETE /api/budget/categories/:id` - Delete category

### **Transactions**
- `GET /api/transactions` - Get transaction history
- `POST /api/transactions` - Record new transaction
- `DELETE /api/transactions/:id` - Delete transaction

### **UPI Integration**
- `POST /api/upi/generate-link` - Generate payment link
- `POST /api/upi/parse-qr` - Parse QR code data
- `GET /api/upi/apps` - Get supported UPI apps

### **Enhanced Features**
- `GET /api/onboarding/status` - Get onboarding status
- `POST /api/onboarding/complete` - Complete onboarding
- `GET /api/savings/goals` - Get savings goals
- `POST /api/savings/goals` - Create savings goal
- `PUT /api/savings/goals/:id` - Update savings goal
- `DELETE /api/savings/goals/:id` - Delete savings goal

## 🎯 **Competition Demo Features**

### **Professional Presentation**
- Clean, modern UI suitable for demo
- Smooth animations and transitions
- Professional color scheme and typography
- Responsive design for different screen sizes

### **Smart Features**
- Intelligent budget recommendations
- Visual data representation with charts
- Proactive financial insights
- Goal tracking with progress visualization

### **User Experience**
- Intuitive onboarding flow
- Contextual help and guidance
- Error handling with specific messages
- Success feedback and celebrations

### **Technical Excellence**
- Proper error handling and logging
- Security best practices
- Clean, maintainable code structure
- Comprehensive API documentation

## 🛠️ **Development Notes**

### **Code Quality**
- ESLint configuration for code consistency
- Proper error boundaries and handling
- Comprehensive logging for debugging
- Input validation on both frontend and backend

### **Security Measures**
- JWT token authentication
- Password hashing with bcrypt
- CORS configuration for cross-origin requests
- Input sanitization and validation
- SQL injection prevention
- OTP-based verification system

### **Performance Optimization**
- Database indexing for faster queries
- Efficient React component structure
- Lazy loading where appropriate
- Optimized bundle size

## 📝 **Legal Disclaimer**

This application is designed for personal finance tracking and budgeting purposes only. It does NOT:
- Store bank credentials or UPI PINs
- Process or handle actual money transfers
- Access user's bank accounts directly
- Store sensitive financial information

All payments are processed through external UPI applications. Users are responsible for their financial decisions and transactions.

## 🤝 **Contributing**

This project is built for demonstration purposes. For any issues or suggestions, please create an issue or submit a pull request.

## 📄 **License**

This project is open source and available under the MIT License.
