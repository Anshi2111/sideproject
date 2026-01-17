const { body, validationResult } = require('express-validator');

// Validation rules
const signupValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body('termsAccepted')
    .custom((value) => {
      if (value === 'true' || value === true) {
        return true;
      }
      throw new Error('Terms and conditions must be accepted');
    })
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const salaryValidation = [
  body('salary')
    .isFloat({ min: 0 })
    .withMessage('Salary must be a positive number')
];

const categoryValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Category name must be 1-50 characters'),
  body('allocatedAmount')
    .isFloat({ min: 0 })
    .withMessage('Allocated amount must be a positive number'),
  body('color')
    .optional()
    .matches(/^#[0-9A-F]{6}$/i)
    .withMessage('Color must be a valid hex color')
];

const transactionValidation = [
  body('categoryId')
    .isInt({ min: 1 })
    .withMessage('Valid category ID is required'),
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description must be less than 200 characters'),
  body('upiId')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('UPI ID must be less than 100 characters'),
  body('payeeName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Payee name must be less than 100 characters')
];

// Enhanced validation result handler with detailed error messages
const handleValidationErrors = (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorDetails = errors.array();
      console.log('❌ Validation errors:', errorDetails);
      
      // Create user-friendly error messages
      const fieldErrors = {};
      const messages = [];
      
      errorDetails.forEach(error => {
        fieldErrors[error.path] = error.msg;
        messages.push(`${error.path}: ${error.msg}`);
      });
      
      const userMessage = messages.length === 1 ? 
        messages[0] : 
        `Please fix the following errors: ${messages.join(', ')}`;
      
      return res.status(400).json({
        error: userMessage,
        code: 'VALIDATION_ERROR',
        details: errorDetails,
        fields: fieldErrors,
        timestamp: new Date().toISOString(),
        requestId: req.requestId
      });
    }
    next();
  } catch (error) {
    console.error('❌ Validation processing error:', error);
    res.status(500).json({
      error: 'Validation processing failed. Please try again.',
      code: 'VALIDATION_PROCESSING_ERROR',
      timestamp: new Date().toISOString(),
      requestId: req.requestId
    });
  }
};

module.exports = {
  signupValidation,
  loginValidation,
  salaryValidation,
  categoryValidation,
  transactionValidation,
  handleValidationErrors
};