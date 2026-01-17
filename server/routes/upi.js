const express = require('express');
const db = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Generate UPI payment link
router.post('/generate-link', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { categoryId, amount, upiId, payeeName, description, upiApp } = req.body;

    // Validate inputs
    if (!categoryId || !amount || !upiId || !upiApp) {
      return res.status(400).json({
        error: 'Missing required fields: categoryId, amount, upiId, upiApp',
        code: 'MISSING_FIELDS'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        error: 'Amount must be greater than 0',
        code: 'INVALID_AMOUNT'
      });
    }

    // Verify category belongs to user and has sufficient balance
    const category = await db.getQuery(
      'SELECT id, name, current_balance FROM categories WHERE id = ? AND user_id = ?',
      [categoryId, userId]
    );

    if (!category) {
      return res.status(404).json({
        error: 'Category not found',
        code: 'CATEGORY_NOT_FOUND'
      });
    }

    if (category.current_balance < amount) {
      return res.status(400).json({
        error: 'Insufficient balance in category',
        code: 'INSUFFICIENT_BALANCE',
        available: category.current_balance,
        requested: amount
      });
    }

    // Generate UPI deep link based on app
    const upiLinks = {
      phonepe: `phonepe://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName || 'Payment')}&am=${amount}&tn=${encodeURIComponent(description || `Payment from ${category.name}`)}`,
      googlepay: `tez://upi/pay?pa=${upiId}&pn=${encodeURIComponent(payeeName || 'Payment')}&am=${amount}&tn=${encodeURIComponent(description || `Payment from ${category.name}`)}`,
      paytm: `paytmmp://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName || 'Payment')}&am=${amount}&tn=${encodeURIComponent(description || `Payment from ${category.name}`)}`,
      bhim: `bhim://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName || 'Payment')}&am=${amount}&tn=${encodeURIComponent(description || `Payment from ${category.name}`)}`,
      generic: `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName || 'Payment')}&am=${amount}&tn=${encodeURIComponent(description || `Payment from ${category.name}`)}`
    };

    const paymentLink = upiLinks[upiApp.toLowerCase()] || upiLinks.generic;

    res.json({
      success: true,
      paymentLink,
      paymentDetails: {
        upiId,
        payeeName: payeeName || 'Payment',
        amount,
        description: description || `Payment from ${category.name}`,
        categoryName: category.name,
        availableBalance: category.current_balance
      },
      instructions: [
        '1. Click the payment link to open your UPI app',
        '2. Verify the payment details in your UPI app',
        '3. Complete the payment using your UPI PIN',
        '4. Return to this app and confirm payment status',
        '5. The amount will be deducted from your category balance'
      ],
      disclaimer: 'This app does not store your UPI PIN or bank details. Payment is processed by your UPI app.'
    });

  } catch (error) {
    console.error('UPI link generation error:', error);
    res.status(500).json({
      error: 'Failed to generate payment link',
      code: 'UPI_LINK_ERROR'
    });
  }
});

// Parse UPI QR code data
router.post('/parse-qr', authenticateToken, async (req, res) => {
  try {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({
        error: 'QR data is required',
        code: 'MISSING_QR_DATA'
      });
    }

    // Parse UPI QR code format
    // Standard format: upi://pay?pa=UPI_ID&pn=PAYEE_NAME&am=AMOUNT&tn=TRANSACTION_NOTE
    let parsedData = {};

    try {
      if (qrData.startsWith('upi://pay?')) {
        const url = new URL(qrData);
        parsedData = {
          upiId: url.searchParams.get('pa'),
          payeeName: url.searchParams.get('pn'),
          amount: url.searchParams.get('am'),
          transactionNote: url.searchParams.get('tn'),
          merchantCode: url.searchParams.get('mc'),
          transactionId: url.searchParams.get('tr')
        };
      } else {
        // Try to extract UPI ID from plain text
        const upiIdMatch = qrData.match(/([a-zA-Z0-9.\-_]+@[a-zA-Z0-9.\-_]+)/);
        if (upiIdMatch) {
          parsedData.upiId = upiIdMatch[1];
        }
      }

      if (!parsedData.upiId) {
        return res.status(400).json({
          error: 'Invalid QR code format - UPI ID not found',
          code: 'INVALID_QR_FORMAT'
        });
      }

      res.json({
        success: true,
        parsedData: {
          upiId: parsedData.upiId,
          payeeName: parsedData.payeeName || 'Unknown Payee',
          amount: parsedData.amount ? parseFloat(parsedData.amount) : null,
          transactionNote: parsedData.transactionNote || '',
          merchantCode: parsedData.merchantCode || null,
          transactionId: parsedData.transactionId || null
        }
      });

    } catch (parseError) {
      console.error('QR parsing error:', parseError);
      return res.status(400).json({
        error: 'Failed to parse QR code data',
        code: 'QR_PARSE_ERROR'
      });
    }

  } catch (error) {
    console.error('QR processing error:', error);
    res.status(500).json({
      error: 'Failed to process QR code',
      code: 'QR_PROCESSING_ERROR'
    });
  }
});

// Get supported UPI apps
router.get('/apps', (req, res) => {
  try {
    const supportedApps = [
      {
        id: 'phonepe',
        name: 'PhonePe',
        icon: '📱',
        scheme: 'phonepe://',
        popular: true
      },
      {
        id: 'googlepay',
        name: 'Google Pay',
        icon: '💳',
        scheme: 'tez://',
        popular: true
      },
      {
        id: 'paytm',
        name: 'Paytm',
        icon: '💰',
        scheme: 'paytmmp://',
        popular: true
      },
      {
        id: 'bhim',
        name: 'BHIM',
        icon: '🏛️',
        scheme: 'bhim://',
        popular: false
      },
      {
        id: 'generic',
        name: 'Other UPI App',
        icon: '🔗',
        scheme: 'upi://',
        popular: false
      }
    ];

    res.json({
      apps: supportedApps,
      note: 'Select your preferred UPI app to complete payments'
    });

  } catch (error) {
    console.error('UPI apps fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch UPI apps',
      code: 'UPI_APPS_ERROR'
    });
  }
});

module.exports = router;