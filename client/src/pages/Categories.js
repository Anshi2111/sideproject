import React, { useState } from 'react';
import { useBudget } from '../contexts/BudgetContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { getIconForCategory } from '../utils/categoryIcons';
import { 
  FiPlus, 
  FiEdit3, 
  FiTrash2, 
  FiDollarSign,
  FiPieChart,
  FiCreditCard,
  FiPercent,
  FiAlertTriangle,
  FiX
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Categories = () => {
  const { 
    budgetData, 
    loading, 
    createCategory, 
    updateCategory, 
    deleteCategory,
    calculatePercentage,
    getTotalAllocatedPercentage,
    getUnallocatedPercentage,
    validateCategoryAllocation
  } = useBudget();
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    percentage: '',
    color: '#3B82F6'
  });

  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getAmountFromPercentage = (percentage) => {
    return (parseFloat(percentage) / 100) * budgetData.monthlySalary;
  };

  const getValidationMessage = () => {
    const percentage = parseFloat(formData.percentage) || 0;
    const amount = getAmountFromPercentage(percentage);
    const excludeId = editingCategory?.id || null;
    const validation = validateCategoryAllocation(amount, excludeId);
    
    if (!validation.isValid) {
      return {
        type: 'error',
        message: `This allocation would exceed 100% by ${validation.exceededBy.toFixed(1)}%`
      };
    }
    
    if (validation.percentage > 90) {
      return {
        type: 'warning',
        message: `This allocation uses ${validation.percentage.toFixed(1)}% of your total income`
      };
    }
    
    return null;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    const percentage = parseFloat(formData.percentage);
    const amount = getAmountFromPercentage(percentage);
    
    const categoryData = {
      name: formData.name.trim(),
      allocatedAmount: amount,
      color: formData.color
    };

    if (!categoryData.name || isNaN(percentage) || percentage <= 0) {
      return;
    }

    let result;
    if (editingCategory) {
      result = await updateCategory(editingCategory.id, categoryData);
    } else {
      result = await createCategory(categoryData);
    }

    if (result.success) {
      resetForm();
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      percentage: '',
      color: '#3B82F6'
    });
    setShowCreateForm(false);
    setEditingCategory(null);
  };

  const handleEdit = (category) => {
    const percentage = calculatePercentage(category.allocated_amount, budgetData.monthlySalary);
    setFormData({
      name: category.name,
      percentage: percentage.toFixed(1),
      color: category.color
    });
    setEditingCategory(category);
    setShowCreateForm(true);
  };

  const handleDelete = async (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      await deleteCategory(categoryId);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading categories..." />;
  }

  const totalAllocatedPercentage = getTotalAllocatedPercentage();
  const unallocatedPercentage = getUnallocatedPercentage();
  const validationMessage = getValidationMessage();

  return (
    <div className="categories-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Budget Categories</h1>
          <p className="page-subtitle">Manage your percentage-based budget allocation</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn btn-primary"
        >
          <FiPlus />
          Add Category
        </button>
      </div>

      {/* Budget Overview */}
      <div className="budget-overview-card">
        <h3 className="overview-title">
          <FiPieChart />
          Budget Overview
        </h3>
        <div className="overview-stats">
          <div className="stat-item">
            <span className="stat-label">Monthly Income</span>
            <span className="stat-value">{formatCurrency(budgetData.monthlySalary)}</span>
            <span className="stat-percentage">100%</span>
          </div>
          <div className="stat-item allocated">
            <span className="stat-label">Allocated</span>
            <span className="stat-value">{formatCurrency(budgetData.summary.totalAllocated)}</span>
            <span className="stat-percentage">{totalAllocatedPercentage.toFixed(1)}%</span>
          </div>
          <div className="stat-item unallocated">
            <span className="stat-label">Unallocated</span>
            <span className="stat-value">{formatCurrency(budgetData.monthlySalary - budgetData.summary.totalAllocated)}</span>
            <span className="stat-percentage">{unallocatedPercentage.toFixed(1)}%</span>
          </div>
        </div>
        
        {unallocatedPercentage < 0 && (
          <div className="allocation-warning">
            <FiAlertTriangle />
            <span>You have over-allocated your budget by {Math.abs(unallocatedPercentage).toFixed(1)}%</span>
          </div>
        )}
      </div>

      {/* Categories List */}
      <div className="categories-list">
        {budgetData.categories.length === 0 ? (
          <div className="empty-categories">
            <div className="empty-icon">
              <FiPercent />
            </div>
            <h3>No categories yet</h3>
            <p>Create your first budget category to start managing your money by percentages</p>
            <button 
              onClick={() => setShowCreateForm(true)}
              className="btn btn-primary"
            >
              <FiPlus />
              Create Category
            </button>
          </div>
        ) : (
          <div className="category-grid">
            {budgetData.categories.map((category) => {
              const percentage = calculatePercentage(category.allocated_amount, budgetData.monthlySalary);
              const spentAmount = category.allocated_amount - category.current_balance;
              const spentPercentage = calculatePercentage(spentAmount, category.allocated_amount);
              
              return (
                <div key={category.id} className="category-card">
                  <div className="category-header">
                    <div className="category-info">
                      <div 
                        className="category-icon"
                        style={{ backgroundColor: category.color }}
                      >
                        {getIconForCategory(category.name)}
                      </div>
                      <div className="category-details">
                        <h4 className="category-name">{category.name}</h4>
                        <div className="category-allocation">
                          <span className="percentage-primary">
                            {percentage.toFixed(1)}%
                          </span>
                          <span className="amount-secondary">
                            {formatCurrency(category.allocated_amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="category-actions">
                      <button
                        onClick={() => handleEdit(category)}
                        className="action-btn edit"
                      >
                        <FiEdit3 />
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="action-btn delete"
                      >
                        <FiTrash2 />
                      </button>
                      <Link
                        to={`/payment/${category.id}`}
                        className="pay-button"
                      >
                        <FiCreditCard />
                        Pay
                      </Link>
                    </div>
                  </div>

                  <div className="category-progress">
                    <div className="progress-info">
                      <span className="spent-info">
                        Spent: {spentPercentage.toFixed(1)}% ({formatCurrency(spentAmount)})
                      </span>
                      <span className="remaining-info">
                        Remaining: {formatCurrency(category.current_balance)}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ 
                          width: `${Math.min(spentPercentage, 100)}%`,
                          backgroundColor: spentPercentage > 90 ? '#ef4444' : 
                                         spentPercentage > 75 ? '#f59e0b' : '#10b981'
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create/Edit Form Modal */}
      {showCreateForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingCategory ? 'Edit Category' : 'Create Category'}</h3>
              <button onClick={resetForm} className="modal-close">
                <FiX />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="category-form">
              <div className="form-group">
                <label className="form-label">Category Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="form-input"
                  placeholder="e.g., Food & Dining"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Budget Allocation
                  <span className="label-help">
                    ({unallocatedPercentage.toFixed(1)}% available)
                  </span>
                </label>
                <div className="percentage-input">
                  <input
                    type="number"
                    value={formData.percentage}
                    onChange={(e) => setFormData(prev => ({ ...prev, percentage: e.target.value }))}
                    className="form-input"
                    placeholder="0.0"
                    min="0"
                    max="100"
                    step="0.1"
                    required
                  />
                  <span className="input-suffix">%</span>
                </div>
                {formData.percentage && (
                  <div className="amount-preview">
                    = {formatCurrency(getAmountFromPercentage(formData.percentage))}
                  </div>
                )}
              </div>

              {validationMessage && (
                <div className={`validation-message ${validationMessage.type}`}>
                  <FiAlertTriangle />
                  {validationMessage.message}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Color</label>
                <div className="color-picker">
                  {colors.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                      className={`color-option ${formData.color === color ? 'selected' : ''}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button type="button" onClick={resetForm} className="btn btn-secondary">
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={validationMessage?.type === 'error'}
                >
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;