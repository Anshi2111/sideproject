# Personal Finance App - Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### Installation Steps

1. **Install root dependencies:**
   ```bash
   npm install
   ```

2. **Setup Backend:**
   ```bash
   cd server
   npm install
   ```

3. **Setup Frontend:**
   ```bash
   cd client
   npm install
   ```

4. **Start Development:**
   ```bash
   # From root directory - runs both frontend and backend
   npm run dev
   ```

   Or run separately:
   ```bash
   # Backend (Terminal 1)
   cd server
   npm run dev

   # Frontend (Terminal 2)
   cd client
   npm start
   ```

5. **Access the app:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api
   - Health Check: http://localhost:5000/health

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

**Frontend (.env):**
```env
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
```

### For Production Deployment

**Backend Environment:**
```env
PORT=5000
JWT_SECRET=generate-a-very-long-random-secret-key
NODE_ENV=production
```

**Frontend Environment:**
```env
REACT_APP_API_URL=https://your-backend-domain.com/api
GENERATE_SOURCEMAP=false
```

## 📱 Testing with Mobile/HTTPS

For testing UPI payments and camera features on mobile devices:

### Using LocalTunnel
```bash
# Install globally
npm install -g localtunnel

# Expose backend
lt --port 5000 --subdomain your-app-backend

# Expose frontend  
lt --port 3000 --subdomain your-app-frontend
```

### Using ngrok
```bash
# Expose backend
ngrok http 5000

# Expose frontend
ngrok http 3000
```

### Using Cloudflared
```bash
# Expose backend
cloudflared tunnel --url localhost:5000

# Expose frontend
cloudflared tunnel --url localhost:3000
```

Update your frontend .env with the HTTPS URL:
```env
REACT_APP_API_URL=https://your-tunnel-url.com/api
```

## 🚀 Production Deployment

### Backend Deployment (Render/Railway/Heroku)

1. **Create new service**
2. **Connect your repository**
3. **Set environment variables:**
   - `PORT=5000`
   - `JWT_SECRET=your-production-secret`
   - `NODE_ENV=production`
4. **Build command:** `cd server && npm install`
5. **Start command:** `cd server && npm start`

### Frontend Deployment (Vercel/Netlify)

1. **Connect your repository**
2. **Set build settings:**
   - Build command: `cd client && npm run build`
   - Publish directory: `client/build`
3. **Set environment variables:**
   - `REACT_APP_API_URL=https://your-backend-url.com/api`

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT authentication
- ✅ Input validation and sanitization
- ✅ SQL injection prevention
- ✅ CORS configuration
- ✅ Helmet security headers
- ✅ Non-custodial architecture
- ✅ No sensitive data storage

## 📊 Database

The app uses SQLite with automatic table creation. Database file is created at `server/database/finance.db`.

### Tables Created:
- `users` - User accounts
- `categories` - Budget categories
- `transactions` - Payment history
- `budget_resets` - Monthly reset tracking

## 🎯 Key Features

### ✅ Authentication
- Secure signup/login
- Email validation
- Password strength requirements
- Mandatory terms acceptance

### ✅ Budget Management
- Monthly salary setup
- Category creation and management
- Real-time balance tracking
- Budget allocation and monitoring

### ✅ UPI Payments (Non-Custodial)
- QR code scanning
- Multiple UPI app support
- Payment link generation
- Manual confirmation workflow
- Transaction history

### ✅ Security & Compliance
- No bank credential storage
- No UPI PIN access
- No direct money handling
- Legal disclaimer enforcement
- User consent requirements

## 🐛 Troubleshooting

### Common Issues

**Backend won't start:**
- Check if port 5000 is available
- Verify Node.js version (16+)
- Check environment variables

**Frontend can't connect to backend:**
- Verify REACT_APP_API_URL in .env
- Check if backend is running
- Verify CORS configuration

**Camera not working:**
- Ensure HTTPS connection
- Check browser permissions
- Verify camera hardware

**UPI links not opening:**
- Test on mobile device
- Verify UPI app installation
- Check deep link format

### Database Issues

**Reset database:**
```bash
cd server/database
rm finance.db
# Restart server to recreate tables
```

**View database:**
```bash
sqlite3 server/database/finance.db
.tables
.schema users
```

## 📞 Support

For issues or questions:
1. Check this setup guide
2. Review error logs in console
3. Verify environment configuration
4. Test with fresh database

## 🔄 Updates

To update the app:
1. Pull latest changes
2. Run `npm install` in root, server, and client
3. Restart development servers
4. Check for breaking changes in environment variables