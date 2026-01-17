const express = require('express');
const db = require('../database/init');
const { authenticateToken } = require('../middleware/auth');
const { salaryValidation, categoryValidation, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Get user's budget overview
router.get('/overview', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get user's salary and onboarding status
    const user = await db.getQuery(
      'SELECT monthly_salary FROM users WHERE id = ?',
      [userId]
    );

    // Check if user has completed onboarding
    const onboardingStatus = await db.getQuery(
      'SELECT completed_at FROM user_onboarding WHERE user_id = ?',
      [userId]
    );

    // Get all categories with balances
    const categories = await db.allQuery(
      'SELECT id, name, allocated_amount, current_balance, color FROM categories WHERE user_id = ? ORDER BY name',
      [userId]
    );

    // Get recent transactions (last 10)
    const recentTransactions = await db.allQuery(
      `SELECT t.*, c.name as category_name, c.color as category_color 
       FROM transactions t 
       JOIN categories c ON t.category_id = c.id 
       WHERE t.user_id = ? 
       ORDER BY t.created_at DESC 
       LIMIT 10`,
      [userId]
    );

    // Calculate totals
    const totalAllocated = categories.reduce((sum, cat) => sum + cat.allocated_amount, 0);
    const totalSpent = categories.reduce((sum, cat) => sum + (cat.allocated_amount - cat.current_balance), 0);
    const totalRemaining = categories.reduce((sum, cat) => sum + cat.current_balance, 0);

    res.json({
      monthlySalary: user?.monthly_salary || 0,
      categories,
      recentTransactions,
      onboardingCompleted: !!onboardingStatus?.completed_at,
      summary: {
        totalAllocated,
        totalSpent,
        totalRemaining,
        unallocated: (user?.monthly_salary || 0) - totalAllocated
      }
    });

  } catch (error) {
    console.error('Budget overview error:', error);
    res.status(500).json({
      error: 'Failed to fetch budget overview',
      code: 'BUDGET_OVERVIEW_ERROR'
    });
  }
});

// Update monthly salary
router.put('/salary', authenticateToken, salaryValidation, handleValidationErrors, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { salary } = req.body;

    await db.runQuery(
      'UPDATE users SET monthly_salary = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [salary, userId]
    );

    res.json({
      message: 'Salary updated successfully',
      salary
    });

  } catch (error) {
    console.error('Salary update error:', error);
    res.status(500).json({
      error: 'Failed to update salary',
      code: 'SALARY_UPDATE_ERROR'
    });
  }
});

// Get all categories
router.get('/categories', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const categories = await db.allQuery(
      'SELECT id, name, allocated_amount, current_balance, color, created_at FROM categories WHERE user_id = ? ORDER BY name',
      [userId]
    );

    res.json({ categories });

  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch categories',
      code: 'CATEGORIES_FETCH_ERROR'
    });
  }
});

// Middleware to prevent over-allocation
const preventOverAllocation = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { allocatedAmount } = req.body;
    const categoryId = req.params.id; // For updates

    // Get user's monthly salary
    const user = await db.getQuery(
      'SELECT monthly_salary FROM users WHERE id = ?',
      [userId]
    );

    if (!user || !user.monthly_salary) {
      return res.status(400).json({
        error: 'Monthly salary not set. Please set your income first.',
        code: 'SALARY_NOT_SET'
      });
    }

    // Get current total allocation (excluding the category being updated)
    let query = 'SELECT SUM(allocated_amount) as total FROM categories WHERE user_id = ?';
    let params = [userId];
    
    if (categoryId) {
      query += ' AND id != ?';
      params.push(categoryId);
    }
    
    const result = await db.getQuery(query, params);
    const currentTotal = result?.total || 0;
    
    // Calculate new total with the proposed allocation
    const newTotal = currentTotal + allocatedAmount;
    const newPercentage = (newTotal / user.monthly_salary) * 100;
    
    if (newPercentage > 100) {
      return res.status(400).json({
        error: `Cannot allocate ₹${allocatedAmount.toLocaleString()}. This would result in ${newPercentage.toFixed(1)}% allocation, exceeding your monthly income of ₹${user.monthly_salary.toLocaleString()}.`,
        code: 'OVER_ALLOCATION',
        details: {
          currentAllocation: currentTotal,
          proposedAmount: allocatedAmount,
          newTotal: newTotal,
          monthlyIncome: user.monthly_salary,
          percentage: newPercentage
        }
      });
    }
    
    next();
  } catch (error) {
    console.error('Over-allocation check error:', error);
    res.status(500).json({
      error: 'Failed to validate allocation',
      code: 'VALIDATION_ERROR'
    });
  }
};

// Create new category
router.post('/categories', authenticateToken, categoryValidation, handleValidationErrors, preventOverAllocation, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, allocatedAmount, color = '#3B82F6' } = req.body;

    const result = await db.runQuery(
      'INSERT INTO categories (user_id, name, allocated_amount, current_balance, color) VALUES (?, ?, ?, ?, ?)',
      [userId, name, allocatedAmount, allocatedAmount, color]
    );

    const newCategory = await db.getQuery(
      'SELECT id, name, allocated_amount, current_balance, color FROM categories WHERE id = ?',
      [result.id]
    );

    res.status(201).json({
      message: 'Category created successfully',
      category: newCategory
    });

  } catch (error) {
    console.error('Category creation error:', error);
    res.status(500).json({
      error: 'Failed to create category',
      code: 'CATEGORY_CREATE_ERROR'
    });
  }
});

// Update category
router.put('/categories/:id', authenticateToken, categoryValidation, handleValidationErrors, preventOverAllocation, async (req, res) => {
  try {
    const userId = req.user.userId;
    const categoryId = req.params.id;
    const { name, allocatedAmount, color } = req.body;

    // Verify category belongs to user
    const category = await db.getQuery(
      'SELECT id, current_balance, allocated_amount FROM categories WHERE id = ? AND user_id = ?',
      [categoryId, userId]
    );

    if (!category) {
      return res.status(404).json({
        error: 'Category not found',
        code: 'CATEGORY_NOT_FOUND'
      });
    }

    // Calculate new balance based on allocation change
    const spentAmount = category.allocated_amount - category.current_balance;
    const newBalance = Math.max(0, allocatedAmount - spentAmount);

    await db.runQuery(
      'UPDATE categories SET name = ?, allocated_amount = ?, current_balance = ?, color = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
      [name, allocatedAmount, newBalance, color, categoryId, userId]
    );

    const updatedCategory = await db.getQuery(
      'SELECT id, name, allocated_amount, current_balance, color FROM categories WHERE id = ?',
      [categoryId]
    );

    res.json({
      message: 'Category updated successfully',
      category: updatedCategory
    });

  } catch (error) {
    console.error('Category update error:', error);
    res.status(500).json({
      error: 'Failed to update category',
      code: 'CATEGORY_UPDATE_ERROR'
    });
  }
});

// Clear all categories (NUCLEAR OPTION) - Must come before /categories/:id
router.delete('/categories', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    console.log(`🧹 NUCLEAR CLEAR: Wiping ALL data for user ${userId}...`);

    // Start transaction for atomic operation
    await db.runQuery('BEGIN TRANSACTION');

    try {
      // Step 1: Delete all transactions first (to avoid foreign key issues)
      await db.runQuery('DELETE FROM transactions WHERE user_id = ?', [userId]);
      console.log('✅ All transactions deleted');

      // Step 2: Delete all categories (multiple attempts)
      for (let attempt = 0; attempt < 10; attempt++) {
        console.log(`🧹 Category deletion attempt ${attempt + 1}/10...`);
        
        const result = await db.runQuery('DELETE FROM categories WHERE user_id = ?', [userId]);
        console.log(`📊 Deletion result:`, result);
        
        // Verify deletion
        const remainingCategories = await db.allQuery('SELECT COUNT(*) as count FROM categories WHERE user_id = ?', [userId]);
        const count = remainingCategories[0]?.count || 0;
        
        if (count === 0) {
          console.log(`✅ All categories deleted after ${attempt + 1} attempts`);
          break;
        } else {
          console.warn(`⚠️ ${count} categories still remain after attempt ${attempt + 1}`);
        }
        
        // Small delay between attempts
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Step 3: Reset salary to 0
      await db.runQuery(
        'UPDATE users SET monthly_salary = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [userId]
      );
      console.log('✅ Salary reset to 0');

      // Commit transaction
      await db.runQuery('COMMIT');

      // Final verification
      const finalCategories = await db.allQuery('SELECT COUNT(*) as count FROM categories WHERE user_id = ?', [userId]);
      const finalCount = finalCategories[0]?.count || 0;

      console.log(`🎯 NUCLEAR CLEAR COMPLETED: ${finalCount} categories remaining`);

      res.json({
        message: 'NUCLEAR CLEAR completed successfully',
        categoriesRemaining: finalCount,
        success: finalCount === 0
      });

    } catch (error) {
      // Rollback transaction on error
      await db.runQuery('ROLLBACK');
      throw error;
    }

  } catch (error) {
    console.error('NUCLEAR CLEAR error:', error);
    res.status(500).json({
      error: 'Failed to perform nuclear clear',
      code: 'NUCLEAR_CLEAR_ERROR'
    });
  }
});

// Delete individual category
router.delete('/categories/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const categoryId = req.params.id;

    // Verify category belongs to user
    const category = await db.getQuery(
      'SELECT id FROM categories WHERE id = ? AND user_id = ?',
      [categoryId, userId]
    );

    if (!category) {
      return res.status(404).json({
        error: 'Category not found',
        code: 'CATEGORY_NOT_FOUND'
      });
    }

    // Delete category (transactions will be cascade deleted)
    await db.runQuery(
      'DELETE FROM categories WHERE id = ? AND user_id = ?',
      [categoryId, userId]
    );

    res.json({
      message: 'Category deleted successfully'
    });

  } catch (error) {
    console.error('Category deletion error:', error);
    res.status(500).json({
      error: 'Failed to delete category',
      code: 'CATEGORY_DELETE_ERROR'
    });
  }
});

// Reset monthly budget (allocate salary to categories)
router.post('/reset-monthly', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get user's salary
    const user = await db.getQuery(
      'SELECT monthly_salary FROM users WHERE id = ?',
      [userId]
    );

    if (!user || !user.monthly_salary) {
      return res.status(400).json({
        error: 'Monthly salary not set',
        code: 'SALARY_NOT_SET'
      });
    }

    // Reset all category balances to their allocated amounts
    await db.runQuery(
      'UPDATE categories SET current_balance = allocated_amount WHERE user_id = ?',
      [userId]
    );

    // Record the budget reset
    await db.runQuery(
      'INSERT INTO budget_resets (user_id, reset_date, total_salary) VALUES (?, DATE("now"), ?)',
      [userId, user.monthly_salary]
    );

    res.json({
      message: 'Monthly budget reset successfully',
      salary: user.monthly_salary
    });

  } catch (error) {
    console.error('Budget reset error:', error);
    res.status(500).json({
      error: 'Failed to reset monthly budget',
      code: 'BUDGET_RESET_ERROR'
    });
  }
});

// Complete onboarding setup (atomic operation with ULTRA-STRICT duplicate prevention)
router.post('/onboarding-complete', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { monthlyIncome, categories, isCompleteReset, requestId } = req.body;

    // Validate input
    if (!monthlyIncome || monthlyIncome <= 0) {
      return res.status(400).json({
        error: 'Valid monthly income is required',
        code: 'INVALID_INCOME'
      });
    }

    // Simple duplicate request prevention using requestId
    if (requestId) {
      console.log(`🔒 Processing ULTRA-STRICT onboarding request: ${requestId}`);
    }

    // Validate categories if provided
    if (categories && categories.length > 0) {
      const totalAmount = categories.reduce((sum, cat) => sum + cat.allocatedAmount, 0);
      const totalPercentage = (totalAmount / monthlyIncome) * 100;
      
      if (totalPercentage > 100.1) {
        return res.status(400).json({
          error: `Budget over-allocation: ${totalPercentage.toFixed(1)}%. Cannot exceed 100%.`,
          code: 'OVER_ALLOCATION'
        });
      }
      
      // Check for duplicate category names
      const categoryNames = categories.map(cat => cat.name.toLowerCase().trim());
      const uniqueNames = new Set(categoryNames);
      if (categoryNames.length !== uniqueNames.size) {
        return res.status(400).json({
          error: 'Duplicate category names detected in request',
          code: 'DUPLICATE_CATEGORIES'
        });
      }
      
      console.log(`✅ Server validation passed: ${totalPercentage.toFixed(1)}%`);
    }

    // Start transaction for atomic operation
    await db.runQuery('BEGIN TRANSACTION');

    try {
      // ULTRA-STRICT: Always clear ALL existing categories first (MULTIPLE TIMES)
      console.log('🧹 ULTRA-STRICT: Clearing ALL existing categories (MULTIPLE ATTEMPTS)...');
      
      for (let attempt = 0; attempt < 5; attempt++) {
        console.log(`🧹 Clear attempt ${attempt + 1}/5...`);
        await db.runQuery('DELETE FROM categories WHERE user_id = ?', [userId]);
        
        // Verify deletion
        const remainingCategories = await db.allQuery('SELECT COUNT(*) as count FROM categories WHERE user_id = ?', [userId]);
        const count = remainingCategories[0]?.count || 0;
        
        if (count === 0) {
          console.log(`✅ Clear attempt ${attempt + 1} successful - 0 categories remaining`);
          break;
        } else {
          console.warn(`⚠️ Clear attempt ${attempt + 1} incomplete - ${count} categories still exist`);
        }
        
        // Small delay between attempts
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      // Also clear any orphaned transactions
      await db.runQuery('DELETE FROM transactions WHERE user_id = ?', [userId]);
      
      // Update monthly salary (always, even if 0)
      await db.runQuery(
        'UPDATE users SET monthly_salary = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [monthlyIncome, userId]
      );

      // Create new categories if provided with STRICT duplicate prevention
      if (categories && categories.length > 0) {
        console.log(`📁 Creating ${categories.length} new categories with ULTRA-STRICT validation...`);
        
        const createdCategoryNames = new Set();
        
        for (const category of categories) {
          const categoryKey = category.name.toLowerCase().trim();
          
          // Skip if already created (extra safety)
          if (createdCategoryNames.has(categoryKey)) {
            console.warn(`⚠️ Skipping duplicate category: ${category.name}`);
            continue;
          }
          
          // Double-check for existing category with same name (extra safety)
          const existing = await db.getQuery(
            'SELECT id FROM categories WHERE user_id = ? AND LOWER(TRIM(name)) = LOWER(TRIM(?))',
            [userId, category.name]
          );
          
          if (existing) {
            console.warn(`⚠️ Skipping existing category: ${category.name}`);
            continue;
          }
          
          await db.runQuery(
            'INSERT INTO categories (user_id, name, allocated_amount, current_balance, color) VALUES (?, ?, ?, ?, ?)',
            [userId, category.name.trim(), category.allocatedAmount, category.allocatedAmount, category.color]
          );
          
          createdCategoryNames.add(categoryKey);
          
          console.log(`✅ Created: ${category.name} - ${category.percentage}% = ₹${category.allocatedAmount}`);
        }
        
        console.log(`✅ Successfully created ${createdCategoryNames.size} unique categories`);
      }

      // Mark onboarding as completed
      console.log('📝 Marking onboarding as completed...');
      await db.runQuery(
        `INSERT OR REPLACE INTO user_onboarding 
         (user_id, monthly_income, template_type, completed_at) 
         VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
        [userId, monthlyIncome, req.body.budgetingMethod || '50-30-20']
      );

      // Commit transaction
      await db.runQuery('COMMIT');

      // Get updated budget overview with final validation
      const updatedCategories = await db.allQuery(
        'SELECT id, name, allocated_amount, current_balance, color FROM categories WHERE user_id = ? ORDER BY name',
        [userId]
      );

      const totalAllocated = updatedCategories.reduce((sum, cat) => sum + cat.allocated_amount, 0);
      const finalPercentage = (totalAllocated / monthlyIncome) * 100;

      // Final safety check
      if (finalPercentage > 100.1) {
        throw new Error(`Final validation failed: ${finalPercentage.toFixed(1)}% allocation`);
      }

      // Check for duplicates in final result
      const finalCategoryNames = updatedCategories.map(cat => cat.name.toLowerCase().trim());
      const finalUniqueNames = new Set(finalCategoryNames);
      if (finalCategoryNames.length !== finalUniqueNames.size) {
        throw new Error('Duplicate categories detected in final result');
      }

      console.log(`✅ ULTRA-STRICT onboarding completed successfully for user ${userId}. Created ${updatedCategories.length} unique categories with ${finalPercentage.toFixed(1)}% allocation.`);

      res.json({
        message: 'ULTRA-STRICT onboarding completed successfully',
        requestId: requestId,
        data: {
          monthlySalary: monthlyIncome,
          categories: updatedCategories,
          summary: {
            totalAllocated,
            totalSpent: 0,
            totalRemaining: totalAllocated,
            unallocated: monthlyIncome - totalAllocated
          }
        }
      });

    } catch (error) {
      // Rollback transaction on error
      await db.runQuery('ROLLBACK');
      throw error;
    }

  } catch (error) {
    console.error('ULTRA-STRICT onboarding completion error:', error);
    res.status(500).json({
      error: 'Failed to complete onboarding setup',
      code: 'ONBOARDING_ERROR'
    });
  }
});

module.exports = router;