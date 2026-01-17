require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const db = require('./database/init');

// Import routes
const authRoutes = require('./routes/auth');
const budgetRoutes = require('./routes/budget');
const transactionRoutes = require('./routes/transactions');
const upiRoutes = require('./routes/upi');
const onboardingRoutes = require('./routes/onboarding');
const savingsRoutes = require('./routes/savings');
const otpRoutes = require('./routes/otp');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
if (process.env.NODE_ENV === 'production') {
  app.use(helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "https:"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"]
      }
    }
  }));
} else {
  // Disable CSP in development to allow localhost connections
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  }));
}

// CORS configuration with enhanced security and debugging
app.use(cors({
  origin: function (origin, callback) {
    console.log('🌐 CORS check for origin:', origin);
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      console.log('✅ CORS: Allowing request with no origin');
      return callback(null, true);
    }
    
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3001',
      'http://localhost:5000',  // Allow backend origin for proxy requests
      'http://127.0.0.1:5000'   // Allow backend origin for proxy requests
    ];
    
    // Add production domains
    if (process.env.NODE_ENV === 'production') {
      if (process.env.FRONTEND_URL) {
        allowedOrigins.push(process.env.FRONTEND_URL);
      }
    }
    
    // Check for exact match first
    if (allowedOrigins.includes(origin)) {
      console.log('✅ CORS: Origin allowed (exact match):', origin);
      return callback(null, true);
    }
    
    // Remove trailing slash and check again
    const normalizedOrigin = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) {
      console.log('✅ CORS: Origin allowed (normalized):', normalizedOrigin);
      return callback(null, true);
    }
    
    // Allow localtunnel domains in development
    if (process.env.NODE_ENV !== 'production' && origin.includes('loca.lt')) {
      console.log('✅ CORS: LocalTunnel origin allowed:', origin);
      return callback(null, true);
    }
    
    // Allow ngrok domains in development
    if (process.env.NODE_ENV !== 'production' && origin.includes('ngrok.io')) {
      console.log('✅ CORS: Ngrok origin allowed:', origin);
      return callback(null, true);
    }
    
    // In development, be more permissive for localhost
    if (process.env.NODE_ENV !== 'production' && origin.includes('localhost')) {
      console.log('✅ CORS: Development localhost origin allowed:', origin);
      return callback(null, true);
    }
    
    // Block all other origins
    console.log('❌ CORS: Origin blocked:', origin);
    const error = new Error(`CORS policy violation: Origin ${origin} not allowed`);
    error.status = 403;
    error.code = 'CORS_ERROR';
    callback(error);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Enhanced request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  const requestId = req.headers['x-request-id'] || Math.random().toString(36).substr(2, 9);
  
  // Add request ID to request object for use in error handling
  req.requestId = requestId;
  
  console.log(`📝 [${timestamp}] [${requestId}] ${req.method} ${req.path}`, {
    origin: req.headers.origin,
    userAgent: req.headers['user-agent']?.substring(0, 50) + '...',
    contentType: req.headers['content-type'],
    authorization: req.headers.authorization ? 'Bearer ***' : 'none',
    body: req.method === 'POST' || req.method === 'PUT' ? 
      JSON.stringify(req.body).substring(0, 200) + '...' : 'none'
  });
  
  // Log response when it finishes
  const originalSend = res.send;
  res.send = function(data) {
    console.log(`📤 [${timestamp}] [${requestId}] Response: ${res.statusCode}`, {
      contentLength: data ? data.length : 0,
      duration: Date.now() - new Date(timestamp).getTime() + 'ms'
    });
    originalSend.call(this, data);
  };
  
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/upi', upiRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/savings', savingsRoutes);
app.use('/api/otp', otpRoutes);

// Global error handler with detailed error messages
app.use((err, req, res, next) => {
  const timestamp = new Date().toISOString();
  const requestId = req.headers['x-request-id'] || Math.random().toString(36).substr(2, 9);
  
  console.error(`🚨 [${timestamp}] [${requestId}] Global Error Handler:`, {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    body: req.body,
    headers: req.headers,
    user: req.user?.userId || 'anonymous'
  });

  // Determine error type and create appropriate response
  let statusCode = err.status || err.statusCode || 500;
  let errorCode = err.code || 'INTERNAL_ERROR';
  let userMessage = 'An internal server error occurred';
  let details = {};

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    userMessage = 'Validation failed';
    details = { fields: err.errors };
  } else if (err.name === 'CastError') {
    statusCode = 400;
    errorCode = 'INVALID_ID';
    userMessage = 'Invalid ID format';
  } else if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    statusCode = 409;
    errorCode = 'DUPLICATE_ENTRY';
    userMessage = 'Resource already exists';
  } else if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    statusCode = 400;
    errorCode = 'INVALID_REFERENCE';
    userMessage = 'Referenced resource does not exist';
  } else if (err.message && err.message.includes('SQLITE')) {
    statusCode = 500;
    errorCode = 'DATABASE_ERROR';
    userMessage = 'Database operation failed';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    errorCode = 'INVALID_TOKEN';
    userMessage = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    errorCode = 'TOKEN_EXPIRED';
    userMessage = 'Authentication token has expired';
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    errorCode = 'INVALID_JSON';
    userMessage = 'Invalid JSON in request body';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    errorCode = 'PAYLOAD_TOO_LARGE';
    userMessage = 'Request payload is too large';
  } else if (statusCode === 404) {
    errorCode = 'NOT_FOUND';
    userMessage = 'Resource not found';
  } else if (statusCode === 403) {
    errorCode = 'FORBIDDEN';
    userMessage = 'Access denied';
  } else if (err.message && statusCode === 500) {
    // For development, show actual error message
    if (process.env.NODE_ENV !== 'production') {
      userMessage = err.message;
      errorCode = 'DEV_ERROR';
    }
  }

  // Create error response
  const errorResponse = {
    error: userMessage,
    code: errorCode,
    requestId,
    timestamp,
    ...(Object.keys(details).length > 0 && { details }),
    ...(process.env.NODE_ENV !== 'production' && {
      stack: err.stack,
      originalError: err.message
    })
  };

  res.status(statusCode).json(errorResponse);
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    code: 'NOT_FOUND',
    path: req.originalUrl
  });
});

// Graceful shutdown handler
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await db.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await db.close();
  process.exit(0);
});

// Initialize database and start server
async function startServer() {
  try {
    console.log('Initializing database...');
    await db.initialize();
    console.log('Database initialized successfully');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      
      if (process.env.NODE_ENV !== 'production') {
        console.log(`🌐 API Base URL: http://localhost:${PORT}/api`);
      }
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't exit the process in production, just log the error
  if (process.env.NODE_ENV !== 'production') {
    process.exit(1);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // Exit the process for uncaught exceptions
  process.exit(1);
});

// Start the server
startServer();