import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from './AuthContext';

const BudgetContext = createContext();

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
};

export const BudgetProvider = ({ children }) => {
  const { user } = useAuth();
  const [budgetData, setBudgetData] = useState({
    monthlySalary: 0,
    categories: [],
    recentTransactions: [],
    summary: {
      totalAllocated: 0,
      totalSpent: 0,
      totalRemaining: 0,
      unallocated: 0
    }
  });
  const [loading, setLoading] = useState(true);

  // Load budget data when user is available
  useEffect(() => {
    if (user) {
      loadBudgetData();
    }
  }, [user]);

  const loadBudgetData = async () => {
    try {
      setLoading(true);
      console.log('📊 Loading budget data...');
      const response = await api.get('/budget/overview');
      setBudgetData(response.data);
      console.log('✅ Budget data loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load budget data:', error);
      
      const errorMessage = error.userMessage || error.response?.data?.error || 'Failed to load budget data';
      const errorCode = error.errorCode || error.response?.data?.code || 'BUDGET_LOAD_ERROR';
      
      if (errorCode === 'SERVER_DOWN') {
        toast.error('Server is not running. Please contact support.');
      } else if (errorCode === 'NETWORK_ERROR') {
        toast.error('Network connection failed. Please check your internet connection.');
      } else if (errorCode === 'AUTH_ERROR') {
        toast.error('Session expired. Please login again.');
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const updateSalary = async (salary) => {
    try {
      console.log('💰 Updating salary to:', salary);
      await api.put('/budget/salary', { salary });
      
      setBudgetData(prev => ({
        ...prev,
        monthlySalary: salary,
        summary: {
          ...prev.summary,
          unallocated: salary - prev.summary.totalAllocated
        }
      }));
      
      toast.success('Salary updated successfully');
      console.log('✅ Salary updated successfully');
      return { success: true };
    } catch (error) {
      console.error('❌ Failed to update salary:', error);
      
      const errorMessage = error.userMessage || error.response?.data?.error || 'Failed to update salary';
      const errorCode = error.errorCode || error.response?.data?.code || 'SALARY_UPDATE_ERROR';
      
      if (errorCode === 'VALIDATION_ERROR') {
        toast.error('Please enter a valid salary amount (must be a positive number).');
      } else if (errorCode === 'SERVER_DOWN') {
        toast.error('Server is not running. Please contact support.');
      } else if (errorCode === 'NETWORK_ERROR') {
        toast.error('Network connection failed. Please check your internet connection.');
      } else {
        toast.error(errorMessage);
      }
      
      return { success: false, error: errorMessage, code: errorCode };
    }
  };

  const createCategory = async (categoryData) => {
    try {
      console.log('📁 Creating category:', categoryData);
      const response = await api.post('/budget/categories', categoryData);
      const newCategory = response.data.category;
      
      setBudgetData(prev => ({
        ...prev,
        categories: [...prev.categories, newCategory],
        summary: {
          ...prev.summary,
          totalAllocated: prev.summary.totalAllocated + newCategory.allocated_amount,
          totalRemaining: prev.summary.totalRemaining + newCategory.current_balance,
          unallocated: prev.monthlySalary - (prev.summary.totalAllocated + newCategory.allocated_amount)
        }
      }));
      
      toast.success('Category created successfully');
      console.log('✅ Category created:', newCategory.name);
      return { success: true, category: newCategory };
    } catch (error) {
      console.error('❌ Failed to create category:', error);
      
      const errorMessage = error.userMessage || error.response?.data?.error || 'Failed to create category';
      const errorCode = error.errorCode || error.response?.data?.code || 'CATEGORY_CREATE_ERROR';
      
      if (errorCode === 'VALIDATION_ERROR') {
        toast.error('Please check your input. Category name is required and amount must be positive.');
      } else if (errorCode === 'DUPLICATE_ENTRY') {
        toast.error('A category with this name already exists. Please choose a different name.');
      } else if (errorCode === 'SERVER_DOWN') {
        toast.error('Server is not running. Please contact support.');
      } else if (errorCode === 'NETWORK_ERROR') {
        toast.error('Network connection failed. Please check your internet connection.');
      } else {
        toast.error(errorMessage);
      }
      
      return { success: false, error: errorMessage, code: errorCode };
    }
  };

  const updateCategory = async (categoryId, categoryData) => {
    try {
      const response = await api.put(`/budget/categories/${categoryId}`, categoryData);
      const updatedCategory = response.data.category;
      
      setBudgetData(prev => {
        const updatedCategories = prev.categories.map(cat => 
          cat.id === categoryId ? updatedCategory : cat
        );
        
        const totalAllocated = updatedCategories.reduce((sum, cat) => sum + cat.allocated_amount, 0);
        const totalRemaining = updatedCategories.reduce((sum, cat) => sum + cat.current_balance, 0);
        const totalSpent = totalAllocated - totalRemaining;
        
        return {
          ...prev,
          categories: updatedCategories,
          summary: {
            totalAllocated,
            totalSpent,
            totalRemaining,
            unallocated: prev.monthlySalary - totalAllocated
          }
        };
      });
      
      toast.success('Category updated successfully');
      return { success: true, category: updatedCategory };
    } catch (error) {
      console.error('Failed to update category:', error);
      const errorMessage = error.response?.data?.error || 'Failed to update category';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const deleteCategory = async (categoryId) => {
    try {
      await api.delete(`/budget/categories/${categoryId}`);
      
      setBudgetData(prev => {
        const updatedCategories = prev.categories.filter(cat => cat.id !== categoryId);
        const totalAllocated = updatedCategories.reduce((sum, cat) => sum + cat.allocated_amount, 0);
        const totalRemaining = updatedCategories.reduce((sum, cat) => sum + cat.current_balance, 0);
        const totalSpent = totalAllocated - totalRemaining;
        
        return {
          ...prev,
          categories: updatedCategories,
          summary: {
            totalAllocated,
            totalSpent,
            totalRemaining,
            unallocated: prev.monthlySalary - totalAllocated
          }
        };
      });

      toast.success('Category deleted successfully');
      return { success: true };
    } catch (error) {
      console.error('Failed to delete category:', error);
      const errorMessage = error.response?.data?.error || 'Failed to delete category';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const clearAllCategories = async () => {
    try {
      console.log('🧹 Clearing all categories...');
      
      // Use the new bulk delete endpoint
      await api.delete('/budget/categories');
      
      // Reset budget data
      setBudgetData(prev => ({
        ...prev,
        categories: [],
        summary: {
          totalAllocated: 0,
          totalSpent: 0,
          totalRemaining: 0,
          unallocated: prev.monthlySalary
        }
      }));

      console.log('✅ All categories cleared successfully');
      return { success: true };
    } catch (error) {
      console.error('❌ Failed to clear categories:', error);
      const errorMessage = error.response?.data?.error || 'Failed to clear categories';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Percentage validation functions
  const calculatePercentage = (amount, total) => {
    if (total === 0) return 0;
    return (amount / total) * 100;
  };

  const getTotalAllocatedPercentage = () => {
    return calculatePercentage(budgetData.summary.totalAllocated, budgetData.monthlySalary);
  };

  const getUnallocatedPercentage = () => {
    return 100 - getTotalAllocatedPercentage();
  };

  const validateCategoryAllocation = (newAmount, excludeCategoryId = null) => {
    const currentTotal = budgetData.categories
      .filter(cat => cat.id !== excludeCategoryId)
      .reduce((sum, cat) => sum + cat.allocated_amount, 0);
    
    const newTotal = currentTotal + newAmount;
    const newPercentage = calculatePercentage(newTotal, budgetData.monthlySalary);
    
    return {
      isValid: newPercentage <= 100,
      percentage: newPercentage,
      exceededBy: Math.max(0, newPercentage - 100)
    };
  };

  const createCategoryWithValidation = async (categoryData) => {
    // CRITICAL: Always validate percentage allocation before any operation
    const validation = validateCategoryAllocation(categoryData.allocatedAmount);
    
    if (!validation.isValid) {
      const errorMessage = `Cannot allocate ${validation.percentage.toFixed(1)}% of income. This exceeds 100% by ${validation.exceededBy.toFixed(1)}%. Please reduce the amount or increase your monthly income.`;
      toast.error(errorMessage);
      console.error('❌ Over-allocation prevented:', {
        requestedAmount: categoryData.allocatedAmount,
        currentTotal: budgetData.summary.totalAllocated,
        monthlyIncome: budgetData.monthlySalary,
        resultingPercentage: validation.percentage
      });
      return { success: false, error: errorMessage, code: 'PERCENTAGE_EXCEEDED' };
    }
    
    return await createCategory(categoryData);
  };

  const updateCategoryWithValidation = async (categoryId, categoryData) => {
    // CRITICAL: Always validate percentage allocation before any operation
    const validation = validateCategoryAllocation(categoryData.allocatedAmount, categoryId);
    
    if (!validation.isValid) {
      const errorMessage = `Cannot allocate ${validation.percentage.toFixed(1)}% of income. This exceeds 100% by ${validation.exceededBy.toFixed(1)}%. Please reduce the amount or increase your monthly income.`;
      toast.error(errorMessage);
      console.error('❌ Over-allocation prevented:', {
        categoryId,
        requestedAmount: categoryData.allocatedAmount,
        currentTotal: budgetData.summary.totalAllocated,
        monthlyIncome: budgetData.monthlySalary,
        resultingPercentage: validation.percentage
      });
      return { success: false, error: errorMessage, code: 'PERCENTAGE_EXCEEDED' };
    }
    
    return await updateCategory(categoryId, categoryData);
  };

  const recordTransaction = async (transactionData) => {
    try {
      const response = await api.post('/transactions', transactionData);
      const newTransaction = response.data.transaction;
      
      // Update category balance and add transaction to recent list
      setBudgetData(prev => {
        const updatedCategories = prev.categories.map(cat => 
          cat.id === transactionData.categoryId 
            ? { ...cat, current_balance: cat.current_balance - transactionData.amount }
            : cat
        );
        
        const totalRemaining = updatedCategories.reduce((sum, cat) => sum + cat.current_balance, 0);
        const totalSpent = prev.summary.totalAllocated - totalRemaining;
        
        return {
          ...prev,
          categories: updatedCategories,
          recentTransactions: [newTransaction, ...prev.recentTransactions.slice(0, 9)],
          summary: {
            ...prev.summary,
            totalSpent,
            totalRemaining
          }
        };
      });
      
      toast.success('Transaction recorded successfully');
      return { success: true, transaction: newTransaction };
    } catch (error) {
      console.error('Failed to record transaction:', error);
      const errorMessage = error.response?.data?.error || 'Failed to record transaction';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const resetMonthlyBudget = async () => {
    try {
      await api.post('/budget/reset-monthly');
      await loadBudgetData(); // Reload data after reset
      toast.success('Monthly budget reset successfully');
      return { success: true };
    } catch (error) {
      console.error('Failed to reset budget:', error);
      const errorMessage = error.response?.data?.error || 'Failed to reset budget';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const getCategoryById = (categoryId) => {
    return budgetData.categories.find(cat => cat.id === parseInt(categoryId));
  };

  const value = {
    budgetData,
    loading,
    loadBudgetData,
    updateSalary,
    createCategory: createCategoryWithValidation,
    updateCategory: updateCategoryWithValidation,
    deleteCategory,
    clearAllCategories,
    recordTransaction,
    resetMonthlyBudget,
    getCategoryById,
    // Percentage calculation functions
    calculatePercentage,
    getTotalAllocatedPercentage,
    getUnallocatedPercentage,
    validateCategoryAllocation
  };

  return (
    <BudgetContext.Provider value={value}>
      {children}
    </BudgetContext.Provider>
  );
};