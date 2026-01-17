# Production Deployment Guide

## 🌐 Backend Deployment

### Option 1: Render (Recommended)

1. **Create Account:** Sign up at [render.com](https://render.com)

2. **Create Web Service:**
   - Connect your GitHub repository
   - Select "Web Service"
   - Choose your repository and branch

3. **Configuration:**
   ```
   Name: finance-app-backend
   Environment: Node
   Build Command: cd server && npm install
   Start Command: cd server && npm start
   ```

4. **Environment Variables:**
   ```
   PORT=5000
   JWT_SECRET=generate-a-very-long-random-secret-key-here
   NODE_ENV=production
   ```

5. **Deploy:** Click "Create Web Service"

### Option 2: Railway

1. **Create Account:** Sign up at [railway.app](https://railway.app)

2. **Deploy from GitHub:**
   - Click "Deploy from GitHub"
   - Select your repository
   - Choose "Deploy Now"

3. **Configuration:**
   - Railway auto-detects Node.js
   - Set start command: `cd server && npm start`

4. **Environment Variables:**
   ```
   PORT=$PORT
   JWT_SECRET=your-production-secret
   NODE_ENV=production
   ```

### Option 3: Heroku

1. **Install Heroku CLI**

2. **Create App:**
   ```bash
   heroku create your-finance-app-backend
   ```

3. **Configure:**
   ```bash
   heroku config:set JWT_SECRET=your-production-secret
   heroku config:set NODE_ENV=production
   ```

4. **Deploy:**
   ```bash
   git subtree push --prefix server heroku main
   ```

## 🎨 Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Create Account:** Sign up at [vercel.com](https://vercel.com)

2. **Import Project:**
   - Click "New Project"
   - Import from GitHub
   - Select your repository

3. **Configuration:**
   ```
   Framework Preset: Create React App
   Root Directory: client
   Build Command: npm run build
   Output Directory: build
   Install Command: npm install
   ```

4. **Environment Variables:**
   ```
   REACT_APP_API_URL=https://your-backend-url.onrender.com/api
   ```

5. **Deploy:** Click "Deploy"

### Option 2: Netlify

1. **Create Account:** Sign up at [netlify.com](https://netlify.com)

2. **Deploy from Git:**
   - Click "New site from Git"
   - Choose GitHub and select repository

3. **Build Settings:**
   ```
   Base directory: client
   Build command: npm run build
   Publish directory: client/build
   ```

4. **Environment Variables:**
   ```
   REACT_APP_API_URL=https://your-backend-url.onrender.com/api
   ```

### Option 3: GitHub Pages

1. **Install gh-pages:**
   ```bash
   cd client
   npm install --save-dev gh-pages
   ```

2. **Update package.json:**
   ```json
   {
     "homepage": "https://yourusername.github.io/your-repo-name",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
   }
   ```

3. **Deploy:**
   ```bash
   npm run deploy
   ```

## 🔧 Production Configuration

### Backend Environment Variables

```env
# Required
PORT=5000
JWT_SECRET=use-a-very-long-random-string-minimum-32-characters
NODE_ENV=production

# Optional
DB_PATH=/app/data/finance.db  # For persistent storage
```

### Frontend Environment Variables

```env
# Required
REACT_APP_API_URL=https://your-backend-domain.com/api

# Optional
GENERATE_SOURCEMAP=false
REACT_APP_VERSION=1.0.0
```

## 🗄️ Database Considerations

### SQLite in Production

**Pros:**
- Zero configuration
- No external dependencies
- Perfect for small to medium apps
- Automatic backups possible

**Cons:**
- Single file storage
- Limited concurrent writes
- Platform-specific considerations

### Persistent Storage

For platforms like Render/Railway:

1. **Enable Persistent Disks** (if available)
2. **Set DB_PATH** environment variable
3. **Implement backup strategy**

### Database Backup Script

```bash
#!/bin/bash
# backup-db.sh
DATE=$(date +%Y%m%d_%H%M%S)
cp /app/data/finance.db /app/backups/finance_$DATE.db
```

## 🔒 Security Checklist

### Backend Security

- ✅ Strong JWT secret (32+ characters)
- ✅ HTTPS only in production
- ✅ CORS properly configured
- ✅ Rate limiting (consider adding)
- ✅ Input validation enabled
- ✅ Error messages don't leak info

### Frontend Security

- ✅ API URL uses HTTPS
- ✅ No sensitive data in localStorage
- ✅ CSP headers configured
- ✅ Source maps disabled in production

## 📊 Monitoring & Logging

### Backend Monitoring

Add to your backend:

```javascript
// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});
```

### Error Tracking

Consider adding:
- Sentry for error tracking
- LogRocket for session replay
- Google Analytics for usage

## 🚀 Performance Optimization

### Backend Optimizations

1. **Enable compression:**
   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

2. **Add caching headers:**
   ```javascript
   app.use('/api', (req, res, next) => {
     res.set('Cache-Control', 'no-cache');
     next();
   });
   ```

### Frontend Optimizations

1. **Code splitting** (already enabled in CRA)
2. **Image optimization**
3. **Bundle analysis:**
   ```bash
   npm install --save-dev webpack-bundle-analyzer
   npm run build
   npx webpack-bundle-analyzer build/static/js/*.js
   ```

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Render
        # Add your deployment steps

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        # Add your deployment steps
```

## 📱 Mobile Testing

### Testing UPI Functionality

1. **Deploy to HTTPS** (required for camera)
2. **Test on actual mobile devices**
3. **Verify UPI app integration**
4. **Test QR code scanning**

### Mobile-Specific Considerations

- Camera permissions
- UPI deep links
- Touch-friendly UI
- Network connectivity handling

## 🆘 Troubleshooting Production Issues

### Common Deployment Issues

**Backend not starting:**
- Check environment variables
- Verify Node.js version
- Check build logs

**Frontend can't reach backend:**
- Verify CORS configuration
- Check API URL environment variable
- Ensure HTTPS for both

**Database issues:**
- Check file permissions
- Verify persistent storage
- Review connection logs

### Debugging Tools

1. **Backend logs:**
   ```bash
   # Render
   render logs --service your-service-id

   # Railway
   railway logs

   # Heroku
   heroku logs --tail
   ```

2. **Frontend debugging:**
   - Browser developer tools
   - Network tab for API calls
   - Console for JavaScript errors

## 📞 Production Support

### Monitoring Checklist

- [ ] Health check endpoint responding
- [ ] Database accessible
- [ ] API endpoints working
- [ ] Frontend loading correctly
- [ ] UPI links functioning
- [ ] Camera access working (HTTPS)

### Backup Strategy

1. **Database backups** (daily)
2. **Code repository** (GitHub)
3. **Environment variables** (secure storage)
4. **SSL certificates** (auto-renewal)

### Scaling Considerations

When your app grows:
- Consider PostgreSQL migration
- Add Redis for caching
- Implement rate limiting
- Add load balancing
- Monitor performance metrics