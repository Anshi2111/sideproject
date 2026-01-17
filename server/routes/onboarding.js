const express = require('express');
const db = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user onboarding status
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    console.log('📋 Getting onboarding status for user:', userId);

    const onboarding = await db.getQuery(
      'SELECT * FROM user_onboarding WHERE user_id = ?',
      [userId]
    );

    res.json({
      hasOnboarding: !!onboarding,
      isCompleted: onboarding?.completed_at ? true : false,
      data: onboarding || null
    });

  } catch (error) {
    console.error('❌ Failed to get onboarding status:', error);
    res.status(500).json({
      error: 'Failed to get onboarding status',
      code: 'ONBOARDING_STATUS_ERROR',
      timestamp: new Date().toISOString(),
      requestId: req.requestId
    });
  }
});

// Complete onboarding
router.post('/complete', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      monthlyIncome,
      mainGoal,
      fixedExpenses,
      wantsTemplate,
      templateType
    } = req.body;

    console.log('📋 Completing onboarding for user:', userId, {
      monthlyIncome,
      mainGoal,
      wantsTemplate,
      templateType
    });

    // Validate required fields
    if (!monthlyIncome || monthlyIncome <= 0) {
      return res.status(400).json({
        error: 'Monthly income is required and must be greater than 0',
        code: 'INVALID_MONTHLY_INCOME'
      });
    }

    if (!mainGoal) {
      return res.status(400).json({
        error: 'Main financial goal is required',
        code: 'MISSING_MAIN_GOAL'
      });
    }

    // Check if onboarding already exists
    const existingOnboarding = await db.getQuery(
      'SELECT id FROM user_onboarding WHERE user_id = ?',
      [userId]
    );

    if (existingOnboarding) {
      // Update existing onboarding
      await db.runQuery(
        `UPDATE user_onboarding SET 
         monthly_income = ?, main_goal = ?, fixed_expenses = ?, 
         wants_template = ?, template_type = ?, completed_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ?`,
        [monthlyIncome, mainGoal, fixedExpenses || 0, wantsTemplate ? 1 : 0, templateType || '50-30-20', userId]
      );
    } else {
      // Create new onboarding record
      await db.runQuery(
        `INSERT INTO user_onboarding 
         (user_id, monthly_income, main_goal, fixed_expenses, wants_template, template_type, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [userId, monthlyIncome, mainGoal, fixedExpenses || 0, wantsTemplate ? 1 : 0, templateType || '50-30-20']
      );
    }

    // Update user's monthly salary
    await db.runQuery(
      'UPDATE users SET monthly_salary = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [monthlyIncome, userId]
    );

    console.log('✅ Onboarding completed successfully for user:', userId);

    res.json({
      success: true,
      message: 'Onboarding completed successfully',
      data: {
        monthlyIncome,
        mainGoal,
        fixedExpenses: fixedExpenses || 0,
        wantsTemplate,
        templateType: templateType || '50-30-20'
      }
    });

  } catch (error) {
    console.error('❌ Failed to complete onboarding:', error);
    res.status(500).json({
      error: 'Failed to complete onboarding',
      code: 'ONBOARDING_COMPLETION_ERROR',
      timestamp: new Date().toISOString(),
      requestId: req.requestId
    });
  }
});

module.exports = router;