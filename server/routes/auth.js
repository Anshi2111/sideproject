const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../database/init');
const { signupValidation, loginValidation, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Signup endpoint
router.post('/signup', signupValidation, handleValidationErrors, async (req, res) => {
  try {
    console.log('📝 Signup request received for:', req.body.email);
    const { email, password, termsAccepted, firebaseUid, phoneNumber, firebaseToken } = req.body;

    // Double-check terms acceptance (critical for legal compliance)
    if (termsAccepted !== 'true' && termsAccepted !== true) {
      console.log('❌ Terms not accepted:', termsAccepted);
      return res.status(400).json({
        error: 'Terms and conditions must be accepted to create an account',
        code: 'TERMS_NOT_ACCEPTED'
      });
    }

    console.log('🔍 Checking if user already exists...');
    // Check if user already exists
    const existingUser = await db.getQuery(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser) {
      console.log('❌ User already exists:', email);
      return res.status(409).json({
        error: 'This email is already registered. Please use a different email or try logging in.',
        code: 'EMAIL_EXISTS'
      });
    }

    console.log('🔐 Hashing password...');
    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    console.log('👤 Creating new user...');
    // Create user with optional Firebase data
    const userInsertQuery = firebaseUid 
      ? 'INSERT INTO users (email, password_hash, firebase_uid, phone_number) VALUES (?, ?, ?, ?)'
      : 'INSERT INTO users (email, password_hash) VALUES (?, ?)';
    
    const userInsertParams = firebaseUid 
      ? [email, passwordHash, firebaseUid, phoneNumber]
      : [email, passwordHash];

    const result = await db.runQuery(userInsertQuery, userInsertParams);

    console.log('User created with ID:', result.id); // Debug log

    // Create default categories for new user
    const defaultCategories = [
      { name: 'Food & Dining', color: '#EF4444', allocation: 0.25 },
      { name: 'Transportation', color: '#F59E0B', allocation: 0.15 },
      { name: 'Entertainment', color: '#8B5CF6', allocation: 0.10 },
      { name: 'Shopping', color: '#EC4899', allocation: 0.15 },
      { name: 'Bills & Utilities', color: '#10B981', allocation: 0.20 },
      { name: 'Savings', color: '#3B82F6', allocation: 0.15 }
    ];

    for (const category of defaultCategories) {
      await db.runQuery(
        'INSERT INTO categories (user_id, name, allocated_amount, current_balance, color) VALUES (?, ?, ?, ?, ?)',
        [result.id, category.name, 0, 0, category.color]
      );
    }

    // Generate JWT token
    console.log('JWT_SECRET check:', process.env.JWT_SECRET ? 'JWT_SECRET is set' : 'JWT_SECRET is missing');
    const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';
    const token = jwt.sign(
      { 
        userId: result.id, 
        email,
        firebaseUid: firebaseUid || null,
        phoneNumber: phoneNumber || null
      },
      jwtSecret,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: result.id,
        email,
        firebaseUid: firebaseUid || null,
        phoneNumber: phoneNumber || null
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      error: 'Failed to create user',
      code: 'SIGNUP_ERROR'
    });
  }
});

// Login endpoint
router.post('/login', loginValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await db.getQuery(
      'SELECT id, email, password_hash FROM users WHERE email = ?',
      [email]
    );

    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      jwtSecret,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login failed',
      code: 'LOGIN_ERROR'
    });
  }
});

// Verify token endpoint
router.get('/verify', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        error: 'No token provided',
        code: 'TOKEN_MISSING'
      });
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        return res.status(401).json({
          error: 'Invalid token',
          code: 'TOKEN_INVALID'
        });
      }

      // Get user data
      const user = await db.getQuery(
        'SELECT id, email, monthly_salary FROM users WHERE id = ?',
        [decoded.userId]
      );

      if (!user) {
        return res.status(401).json({
          error: 'User not found',
          code: 'USER_NOT_FOUND'
        });
      }

      res.json({
        valid: true,
        user: {
          id: user.id,
          email: user.email,
          monthlySalary: user.monthly_salary
        }
      });
    });

  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({
      error: 'Token verification failed',
      code: 'VERIFICATION_ERROR'
    });
  }
});

module.exports = router;