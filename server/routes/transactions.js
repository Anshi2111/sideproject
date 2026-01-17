const express = require('express');
const db = require('../database/init');
const { authenticateToken } = require('../middleware/auth');
const { transactionValidation, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Get all transactions for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20, categoryId } = req.query;
    
    const offset = (page - 1) * limit;
    let whereClause = 'WHERE t.user_id = ?';
    let params = [userId];

    if (categoryId) {
      whereClause += ' AND t.category_id = ?';
      params.push(categoryId);
    }

    const transactions = await db.allQuery(
      `SELECT t.*, c.name as category_name, c.color as category_color 
       FROM transactions t 
       JOIN categories c ON t.category_id = c.id 
       ${whereClause}
       ORDER BY t.created_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    // Get total count for pagination
    const countResult = await db.getQuery(
      `SELECT COUNT(*) as total FROM transactions t ${whereClause}`,
      params
    );

    res.json({
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult.total,
        pages: Math.ceil(countResult.total / limit)
      }
    });

  } catch (error) {
    console.error('Transactions fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch transactions',
      code: 'TRANSACTIONS_FETCH_ERROR'
    });
  }
});

// Create new transaction (after payment confirmation)
router.post('/', authenticateToken, transactionValidation, handleValidationErrors, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { categoryId, amount, description, upiId, payeeName } = req.body;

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

    // Create transaction
    const result = await db.runQuery(
      'INSERT INTO transactions (user_id, category_id, amount, description, upi_id, payee_name) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, categoryId, amount, description || null, upiId || null, payeeName || null]
    );

    // Update category balance
    await db.runQuery(
      'UPDATE categories SET current_balance = current_balance - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [amount, categoryId]
    );

    // Get the created transaction with category info
    const transaction = await db.getQuery(
      `SELECT t.*, c.name as category_name, c.color as category_color 
       FROM transactions t 
       JOIN categories c ON t.category_id = c.id 
       WHERE t.id = ?`,
      [result.id]
    );

    res.status(201).json({
      message: 'Transaction recorded successfully',
      transaction
    });

  } catch (error) {
    console.error('Transaction creation error:', error);
    res.status(500).json({
      error: 'Failed to record transaction',
      code: 'TRANSACTION_CREATE_ERROR'
    });
  }
});

// Get transaction by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const transactionId = req.params.id;

    const transaction = await db.getQuery(
      `SELECT t.*, c.name as category_name, c.color as category_color 
       FROM transactions t 
       JOIN categories c ON t.category_id = c.id 
       WHERE t.id = ? AND t.user_id = ?`,
      [transactionId, userId]
    );

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found',
        code: 'TRANSACTION_NOT_FOUND'
      });
    }

    res.json({ transaction });

  } catch (error) {
    console.error('Transaction fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch transaction',
      code: 'TRANSACTION_FETCH_ERROR'
    });
  }
});

// Delete transaction (refund to category)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const transactionId = req.params.id;

    // Get transaction details
    const transaction = await db.getQuery(
      'SELECT id, category_id, amount FROM transactions WHERE id = ? AND user_id = ?',
      [transactionId, userId]
    );

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found',
        code: 'TRANSACTION_NOT_FOUND'
      });
    }

    // Delete transaction
    await db.runQuery(
      'DELETE FROM transactions WHERE id = ? AND user_id = ?',
      [transactionId, userId]
    );

    // Refund amount to category
    await db.runQuery(
      'UPDATE categories SET current_balance = current_balance + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [transaction.amount, transaction.category_id]
    );

    res.json({
      message: 'Transaction deleted and amount refunded',
      refundedAmount: transaction.amount
    });

  } catch (error) {
    console.error('Transaction deletion error:', error);
    res.status(500).json({
      error: 'Failed to delete transaction',
      code: 'TRANSACTION_DELETE_ERROR'
    });
  }
});

// Get monthly spending analytics
router.get('/analytics/monthly', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query;

    // Get spending by category for the month
    const categorySpending = await db.allQuery(
      `SELECT c.name, c.color, SUM(t.amount) as total_spent, COUNT(t.id) as transaction_count
       FROM categories c
       LEFT JOIN transactions t ON c.id = t.category_id 
         AND strftime('%Y', t.created_at) = ? 
         AND strftime('%m', t.created_at) = ?
       WHERE c.user_id = ?
       GROUP BY c.id, c.name, c.color
       ORDER BY total_spent DESC`,
      [year.toString(), month.toString().padStart(2, '0'), userId]
    );

    // Get daily spending for the month
    const dailySpending = await db.allQuery(
      `SELECT DATE(created_at) as date, SUM(amount) as total
       FROM transactions 
       WHERE user_id = ? 
         AND strftime('%Y', created_at) = ? 
         AND strftime('%m', created_at) = ?
       GROUP BY DATE(created_at)
       ORDER BY date`,
      [userId, year.toString(), month.toString().padStart(2, '0')]
    );

    // Calculate totals
    const totalSpent = categorySpending.reduce((sum, cat) => sum + (cat.total_spent || 0), 0);
    const totalTransactions = categorySpending.reduce((sum, cat) => sum + (cat.transaction_count || 0), 0);

    res.json({
      month: parseInt(month),
      year: parseInt(year),
      categorySpending,
      dailySpending,
      summary: {
        totalSpent,
        totalTransactions,
        averagePerDay: dailySpending.length > 0 ? totalSpent / dailySpending.length : 0
      }
    });

  } catch (error) {
    console.error('Analytics fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch analytics',
      code: 'ANALYTICS_FETCH_ERROR'
    });
  }
});

module.exports = router;