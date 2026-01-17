const express = require('express');
const db = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all savings goals for user
router.get('/goals', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    console.log('🎯 Getting savings goals for user:', userId);

    const goals = await db.allQuery(
      `SELECT sg.*, c.name as category_name, c.color as category_color
       FROM savings_goals sg
       LEFT JOIN categories c ON sg.linked_category_id = c.id
       WHERE sg.user_id = ? AND sg.status = 'active'
       ORDER BY sg.created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      goals: goals || []
    });

  } catch (error) {
    console.error('❌ Failed to get savings goals:', error);
    res.status(500).json({
      error: 'Failed to get savings goals',
      code: 'SAVINGS_GOALS_FETCH_ERROR',
      timestamp: new Date().toISOString(),
      requestId: req.requestId
    });
  }
});

// Create new savings goal
router.post('/goals', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      name,
      targetAmount,
      targetDate,
      description,
      linkedCategoryId
    } = req.body;

    console.log('🎯 Creating savings goal for user:', userId, { name, targetAmount });

    // Validate required fields
    if (!name || !name.trim()) {
      return res.status(400).json({
        error: 'Goal name is required',
        code: 'MISSING_GOAL_NAME'
      });
    }

    if (!targetAmount || targetAmount <= 0) {
      return res.status(400).json({
        error: 'Target amount must be greater than 0',
        code: 'INVALID_TARGET_AMOUNT'
      });
    }

    // Validate linked category if provided
    if (linkedCategoryId) {
      const category = await db.getQuery(
        'SELECT id FROM categories WHERE id = ? AND user_id = ?',
        [linkedCategoryId, userId]
      );

      if (!category) {
        return res.status(400).json({
          error: 'Invalid category selected',
          code: 'INVALID_CATEGORY'
        });
      }
    }

    // Create savings goal
    const result = await db.runQuery(
      `INSERT INTO savings_goals 
       (user_id, name, target_amount, target_date, description, linked_category_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, name.trim(), targetAmount, targetDate || null, description || null, linkedCategoryId || null]
    );

    // Get the created goal with category info
    const newGoal = await db.getQuery(
      `SELECT sg.*, c.name as category_name, c.color as category_color
       FROM savings_goals sg
       LEFT JOIN categories c ON sg.linked_category_id = c.id
       WHERE sg.id = ?`,
      [result.id]
    );

    console.log('✅ Savings goal created successfully:', result.id);

    res.json({
      success: true,
      message: 'Savings goal created successfully',
      goal: newGoal
    });

  } catch (error) {
    console.error('❌ Failed to create savings goal:', error);
    res.status(500).json({
      error: 'Failed to create savings goal',
      code: 'SAVINGS_GOAL_CREATE_ERROR',
      timestamp: new Date().toISOString(),
      requestId: req.requestId
    });
  }
});

// Update savings goal
router.put('/goals/:goalId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const goalId = req.params.goalId;
    const {
      name,
      targetAmount,
      currentAmount,
      targetDate,
      description,
      linkedCategoryId
    } = req.body;

    console.log('🎯 Updating savings goal:', goalId, 'for user:', userId);

    // Verify goal belongs to user
    const existingGoal = await db.getQuery(
      'SELECT id FROM savings_goals WHERE id = ? AND user_id = ?',
      [goalId, userId]
    );

    if (!existingGoal) {
      return res.status(404).json({
        error: 'Savings goal not found',
        code: 'GOAL_NOT_FOUND'
      });
    }

    // Validate fields if provided
    if (name && !name.trim()) {
      return res.status(400).json({
        error: 'Goal name cannot be empty',
        code: 'INVALID_GOAL_NAME'
      });
    }

    if (targetAmount && targetAmount <= 0) {
      return res.status(400).json({
        error: 'Target amount must be greater than 0',
        code: 'INVALID_TARGET_AMOUNT'
      });
    }

    if (currentAmount && currentAmount < 0) {
      return res.status(400).json({
        error: 'Current amount cannot be negative',
        code: 'INVALID_CURRENT_AMOUNT'
      });
    }

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];

    if (name !== undefined) {
      updateFields.push('name = ?');
      updateValues.push(name.trim());
    }
    if (targetAmount !== undefined) {
      updateFields.push('target_amount = ?');
      updateValues.push(targetAmount);
    }
    if (currentAmount !== undefined) {
      updateFields.push('current_amount = ?');
      updateValues.push(currentAmount);
    }
    if (targetDate !== undefined) {
      updateFields.push('target_date = ?');
      updateValues.push(targetDate);
    }
    if (description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(description);
    }
    if (linkedCategoryId !== undefined) {
      updateFields.push('linked_category_id = ?');
      updateValues.push(linkedCategoryId);
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    updateValues.push(goalId);

    await db.runQuery(
      `UPDATE savings_goals SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated goal
    const updatedGoal = await db.getQuery(
      `SELECT sg.*, c.name as category_name, c.color as category_color
       FROM savings_goals sg
       LEFT JOIN categories c ON sg.linked_category_id = c.id
       WHERE sg.id = ?`,
      [goalId]
    );

    console.log('✅ Savings goal updated successfully:', goalId);

    res.json({
      success: true,
      message: 'Savings goal updated successfully',
      goal: updatedGoal
    });

  } catch (error) {
    console.error('❌ Failed to update savings goal:', error);
    res.status(500).json({
      error: 'Failed to update savings goal',
      code: 'SAVINGS_GOAL_UPDATE_ERROR',
      timestamp: new Date().toISOString(),
      requestId: req.requestId
    });
  }
});

// Delete savings goal
router.delete('/goals/:goalId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const goalId = req.params.goalId;

    console.log('🎯 Deleting savings goal:', goalId, 'for user:', userId);

    // Verify goal belongs to user
    const existingGoal = await db.getQuery(
      'SELECT id FROM savings_goals WHERE id = ? AND user_id = ?',
      [goalId, userId]
    );

    if (!existingGoal) {
      return res.status(404).json({
        error: 'Savings goal not found',
        code: 'GOAL_NOT_FOUND'
      });
    }

    // Soft delete by updating status
    await db.runQuery(
      'UPDATE savings_goals SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['deleted', goalId]
    );

    console.log('✅ Savings goal deleted successfully:', goalId);

    res.json({
      success: true,
      message: 'Savings goal deleted successfully'
    });

  } catch (error) {
    console.error('❌ Failed to delete savings goal:', error);
    res.status(500).json({
      error: 'Failed to delete savings goal',
      code: 'SAVINGS_GOAL_DELETE_ERROR',
      timestamp: new Date().toISOString(),
      requestId: req.requestId
    });
  }
});

module.exports = router;