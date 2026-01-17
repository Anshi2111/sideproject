import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useBudget } from '../contexts/BudgetContext';
import LoadingSpinner from '../components/LoadingSpinner';
import OnboardingWizard from '../components/OnboardingWizard';
import SmartAlerts from '../components/SmartAlerts';
import BudgetInsights from '../components/BudgetInsights';
import BudgetExport from '../components/BudgetExport';
import SavingsGoalsEnhanced from '../components/SavingsGoalsEnhanced';
import { getIconForCategory } from '../utils/categoryIcons';
import { 
  FiDollarSign,
  FiPieChart, 
  FiPlus,
  FiEdit3,
  FiRefreshCw,
  FiCreditCard,
  FiPercent,
  FiTrash2,
  FiSettings,
  FiEye,
  FiEyeOff
} from 'react-icons/fi';

const Dashboard = () => {
  const { budgetData, loading, updateSalary, resetMonthlyBudget, createCategory, clearAllCategories, loadBudgetData } = useBudget();
  const [isEditingSalary, setIsEditingSalary] = useState(false);
  const [salaryInput, setSalaryInput] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingInProgress, setOnboardingInProgress] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  
  // Enhanced features toggle states
  const [showSmartAlerts, setShowSmartAlerts] = useState(true);
  const [showInsights, setShowInsights] = useState(true);
  const [showExportTools, setShowExportTools] = useState(false);
  const [showSavingsGoals, setShowSavingsGoals] = useState(true);

  // Check if user needs onboarding - IMPROVED LOGIC
  useEffect(() => {
    if (budgetData && !onboardingInProgress) {
      // Show onboarding if user has no monthly salary set (0 or null)
      // This is the primary indicator that setup is incomplete
      const needsOnboarding = budgetData.monthlySalary === 0;
      
      if (needsOnboarding && !showOnboarding) {
        console.log('🎯 Dashboard: Showing onboarding wizard - salary not set');
        console.log('   - Monthly salary:', budgetData.monthlySalary);
        console.log('   - Categories count:', budgetData.categories.length);
        setShowOnboarding(true);
      } else if (!needsOnboarding && showOnboarding) {
        console.log('🎯 Dashboard: Hiding onboarding wizard - salary is set');
        console.log('   - Monthly salary:', budgetData.monthlySalary);
        console.log('   - Categories count:', budgetData.categories.length);
        setShowOnboarding(false);
      }
      
      // Debug logging
      console.log('🔍 Dashboard check:', {
        monthlySalary: budgetData.monthlySalary,
        categoriesCount: budgetData.categories.length,
        needsOnboarding,
        showOnboarding
      });
    }
  }, [budgetData, onboardingInProgress, showOnboarding]);

  // Check for duplicate categories
  const checkForDuplicates = () => {
    if (!budgetData || !budgetData.categories) return false;
    
    const categoryNames = budgetData.categories.map(cat => cat.name.toLowerCase().trim());
    const uniqueNames = new Set(categoryNames);
    const hasDuplicates = categoryNames.length !== uniqueNames.size;
    
    if (hasDuplicates) {
      console.log('🚨 Duplicate categories detected:', categoryNames);
      console.log('🚨 Unique names:', Array.from(uniqueNames));
    }
    
    return hasDuplicates;
  };

  // Auto-fix duplicates by clearing all and restarting
  const handleAutoFixDuplicates = async () => {
    try {
      console.log('🧹 Auto-fixing duplicates and over-allocation...');
      
      // Clear all categories multiple times to ensure complete cleanup
      for (let i = 0; i < 5; i++) {
        console.log(`🧹 Auto-fix clear attempt ${i + 1}/5...`);
        const clearResult = await clearAllCategories();
        if (clearResult.success) {
          console.log(`✅ Auto-fix clear attempt ${i + 1} successful`);
        } else {
          console.warn(`⚠️ Auto-fix clear attempt ${i + 1} failed:`, clearResult.error);
        }
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      
      // Reset salary to 0 to trigger fresh onboarding
      await updateSalary(0);
      
      console.log('✅ Auto-fix completed, restarting onboarding...');
      setShowOnboarding(true);
      
    } catch (error) {
      console.error('❌ Auto-fix failed:', error);
      // Force reload as fallback
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    }
  };

  // Nuclear clear - completely wipe everything
  const handleNuclearClear = async () => {
    if (!window.confirm('🚨 NUCLEAR CLEAR: This will COMPLETELY WIPE ALL your budget data and restart from scratch. This action CANNOT be undone. Are you absolutely sure?')) {
      return;
    }

    if (!window.confirm('⚠️ FINAL WARNING: You will lose ALL categories, transactions, and budget data. Type "DELETE" in the next prompt to confirm.')) {
      return;
    }

    const confirmation = prompt('Type "DELETE" to confirm nuclear clear:');
    if (confirmation !== 'DELETE') {
      alert('Nuclear clear cancelled.');
      return;
    }

    try {
      setIsClearing(true);
      console.log('💥 NUCLEAR CLEAR: Wiping ALL data...');
      
      // Call the nuclear clear endpoint
      const result = await clearAllCategories();
      
      if (result.success) {
        console.log('✅ Nuclear clear successful');
        alert('✅ Nuclear clear completed! The page will reload with a fresh start.');
        
        // Force complete reload
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1000);
      } else {
        throw new Error(result.error || 'Nuclear clear failed');
      }
      
    } catch (error) {
      console.error('❌ Nuclear clear failed:', error);
      alert(`Nuclear clear failed: ${error.message}\n\nTrying force reload...`);
      
      // Force reload anyway
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } finally {
      setIsClearing(false);
    }
  };

  // Handle onboarding completion - uses dedicated API endpoint for atomic operation
  const handleOnboardingComplete = async (onboardingData) => {
    if (onboardingInProgress) {
      console.log('⚠️ Onboarding already in progress, ignoring duplicate request');
      return;
    }

    try {
      setOnboardingInProgress(true);
      console.log('🎯 ATOMIC onboarding completion using dedicated API endpoint');
      console.log('📊 Onboarding data received:', onboardingData);
      
      // Use the dedicated onboarding completion API endpoint
      // This handles everything atomically on the server side
      const response = await fetch('/api/budget/onboarding-complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(onboardingData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ ATOMIC onboarding completed successfully:', result);
      
      // Hide onboarding wizard
      setShowOnboarding(false);
      
      // Reload budget data to reflect the new setup
      console.log('🔄 Reloading budget data after onboarding completion...');
      await loadBudgetData();
      
      console.log('🎯 Dashboard: Onboarding completed, budget data reloaded');
      
    } catch (error) {
      console.error('❌ ATOMIC onboarding failed:', error);
      setShowOnboarding(false);
      
      const errorMessage = error.message || 'Setup failed';
      alert(`Setup failed: ${errorMessage}\n\nPlease try again.`);
    } finally {
      setTimeout(() => {
        setOnboardingInProgress(false);
      }, 1000);
    }
  };

  // Force restart onboarding
  const handleRestartOnboarding = async () => {
    if (!window.confirm('🔄 RESTART SETUP: This will delete ALL categories and restart the onboarding wizard. Continue?')) {
      return;
    }

    try {
      setIsClearing(true);
      console.log('🔄 Restarting onboarding wizard...');
      
      // Clear all data
      await updateSalary(0);
      
      for (let i = 0; i < 3; i++) {
        console.log(`🧹 Clear attempt ${i + 1}/3...`);
        const result = await clearAllCategories();
        if (result.success) {
          console.log(`✅ Clear attempt ${i + 1} successful`);
        } else {
          console.warn(`⚠️ Clear attempt ${i + 1} failed:`, result.error);
        }
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      console.log('✅ Restart completed, showing onboarding wizard...');
      setShowOnboarding(true);
      
    } catch (error) {
      console.error('❌ Restart failed:', error);
      alert(`Restart failed: ${error.message}\n\nThe page will reload to reset the state.`);
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } finally {
      setIsClearing(false);
    }
  };

  const handleSalaryEdit = () => {
    setSalaryInput(budgetData.monthlySalary.toString());
    setIsEditingSalary(true);
  };

  const handleSalarySave = async () => {
    const salary = parseFloat(salaryInput);
    if (isNaN(salary) || salary < 0) {
      return;
    }

    const result = await updateSalary(salary);
    if (result.success) {
      setIsEditingSalary(false);
    }
  };

  const handleSalaryCancel = () => {
    setIsEditingSalary(false);
    setSalaryInput('');
  };

  const handleResetBudget = async () => {
    if (!window.confirm('Are you sure you want to reset your monthly budget? This will restore all category balances to their allocated amounts.')) {
      return;
    }

    setIsResetting(true);
    await resetMonthlyBudget();
    setIsResetting(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const calculatePercentage = (amount, total) => {
    if (total === 0) return 0;
    return (amount / total) * 100;
  };

  const getTotalAllocatedPercentage = () => {
    if (budgetData.monthlySalary === 0) return 0;
    return calculatePercentage(budgetData.summary.totalAllocated, budgetData.monthlySalary);
  };

  const getUnallocatedPercentage = () => {
    return 100 - getTotalAllocatedPercentage();
  };

  // Get category data with percentages and spending info
  const getCategoryData = () => {
    return budgetData.categories.map(category => {
      const percentage = calculatePercentage(category.allocated_amount, budgetData.monthlySalary);
      const spentAmount = category.allocated_amount - category.current_balance;
      const spentPercentage = calculatePercentage(spentAmount, category.allocated_amount);
      
      return {
        ...category,
        percentage: percentage,
        spentAmount: spentAmount,
        spentPercentage: spentPercentage
      };
    });
  };

  if (loading) {
    return <LoadingSpinner text="Loading your budget dashboard..." />;
  }

  const categoryData = getCategoryData();
  const totalAllocatedPercentage = getTotalAllocatedPercentage();
  const unallocatedPercentage = getUnallocatedPercentage();

  console.log('🎯 Dashboard render:', {
    showOnboarding,
    onboardingInProgress,
    salary: budgetData?.monthlySalary,
    categoriesCount: budgetData?.categories?.length,
    totalAllocatedPercentage
  });

  return (
    <div className="new-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Budget Dashboard</h1>
          <p className="dashboard-subtitle">Track. Save. Grow</p>
        </div>
        <div className="header-actions">
          {/* Show Nuclear Clear button if duplicates detected */}
          {(checkForDuplicates() || getTotalAllocatedPercentage() > 100.1) && (
            <button
              onClick={handleNuclearClear}
              disabled={isClearing}
              className="btn btn-danger btn-sm"
              style={{ backgroundColor: '#dc2626', color: 'white', marginRight: '8px' }}
            >
              {isClearing ? (
                <>
                  <div className="spinner"></div>
                  Clearing...
                </>
              ) : (
                <>
                  <FiTrash2 />
                  Nuclear Clear
                </>
              )}
            </button>
          )}
          <button
            onClick={handleRestartOnboarding}
            disabled={isClearing}
            className="btn btn-secondary btn-sm"
          >
            {isClearing ? (
              <>
                <div className="spinner"></div>
                Restarting...
              </>
            ) : (
              <>
                <FiSettings />
                Restart Setup
              </>
            )}
          </button>
          <button
            onClick={handleResetBudget}
            disabled={isResetting}
            className="btn btn-secondary btn-sm"
          >
            {isResetting ? (
              <>
                <div className="spinner"></div>
                Resetting...
              </>
            ) : (
              <>
                <FiRefreshCw />
                Reset Budget
              </>
            )}
          </button>
        </div>
      </div>

      {/* Duplicate Warning */}
      {(checkForDuplicates() || getTotalAllocatedPercentage() > 100.1) && (
        <div className="duplicate-warning">
          <div className="warning-content">
            <h3>🚨 CRITICAL: Massive Duplicate Categories Detected</h3>
            <p>
              <strong>SEVERE CORRUPTION:</strong> {getTotalAllocatedPercentage().toFixed(1)}% allocation 
              {checkForDuplicates() ? ', dozens of duplicate categories' : ''}. 
              Your budget is completely corrupted with {budgetData.categories.length} categories (should be ≤8).
            </p>
            <p><strong>IMMEDIATE ACTION REQUIRED:</strong> Use "Nuclear Clear" to completely wipe all data and start fresh, or "Restart Setup" for guided cleanup.</p>
          </div>
        </div>
      )}

      {/* Income Summary */}
      <div className="income-summary-card">
        <div className="income-header">
          <div className="income-icon">
            <FiDollarSign />
          </div>
          <div className="income-details">
            <span className="income-label">Monthly Income (100%)</span>
            {isEditingSalary ? (
              <div className="income-edit">
                <input
                  type="number"
                  value={salaryInput}
                  onChange={(e) => setSalaryInput(e.target.value)}
                  className="income-input"
                  placeholder="Enter income"
                  autoFocus
                />
                <div className="income-actions">
                  <button onClick={handleSalarySave} className="btn btn-primary btn-xs">
                    Save
                  </button>
                  <button onClick={handleSalaryCancel} className="btn btn-secondary btn-xs">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="income-display">
                <span className="income-amount">{formatCurrency(budgetData.monthlySalary)}</span>
                <button onClick={handleSalaryEdit} className="income-edit-btn">
                  <FiEdit3 />
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="allocation-summary">
          <div className="allocation-item allocated">
            <span className="allocation-label">Allocated</span>
            <span className="allocation-percentage">{totalAllocatedPercentage.toFixed(1)}%</span>
            <span className="allocation-amount">{formatCurrency(budgetData.summary.totalAllocated)}</span>
          </div>
          <div className="allocation-item unallocated">
            <span className="allocation-label">Unallocated</span>
            <span className="allocation-percentage">{unallocatedPercentage.toFixed(1)}%</span>
            <span className="allocation-amount">{formatCurrency(budgetData.monthlySalary - budgetData.summary.totalAllocated)}</span>
          </div>
        </div>
      </div>

      {/* Budget Pie Chart */}
      {categoryData.length > 0 && (
        <div className="budget-chart-card">
          <h3 className="chart-title">
            <FiPieChart />
            Budget Allocation
          </h3>
          <div className="pie-chart-container">
            <svg viewBox="0 0 200 200" className="pie-chart">
              {(() => {
                let cumulativePercentage = 0;
                return categoryData.map((category) => {
                  const startAngle = (cumulativePercentage / 100) * 360;
                  const endAngle = ((cumulativePercentage + category.percentage) / 100) * 360;
                  cumulativePercentage += category.percentage;
                  
                  const startAngleRad = (startAngle - 90) * (Math.PI / 180);
                  const endAngleRad = (endAngle - 90) * (Math.PI / 180);
                  
                  const largeArcFlag = category.percentage > 50 ? 1 : 0;
                  
                  const x1 = 100 + 80 * Math.cos(startAngleRad);
                  const y1 = 100 + 80 * Math.sin(startAngleRad);
                  const x2 = 100 + 80 * Math.cos(endAngleRad);
                  const y2 = 100 + 80 * Math.sin(endAngleRad);
                  
                  const pathData = [
                    `M 100 100`,
                    `L ${x1} ${y1}`,
                    `A 80 80 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                    `Z`
                  ].join(' ');
                  
                  return (
                    <path
                      key={category.id}
                      d={pathData}
                      fill={category.color}
                      stroke="#fff"
                      strokeWidth="2"
                    />
                  );
                });
              })()}
            </svg>
            <div className="chart-legend">
              {categoryData.map((category) => (
                <div key={category.id} className="legend-item">
                  <div 
                    className="legend-color" 
                    style={{ backgroundColor: category.color }}
                  ></div>
                  <span className="legend-label">{category.name}</span>
                  <span className="legend-percentage">{category.percentage.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Category Cards */}
      <div className="categories-section">
        <div className="section-header">
          <h3 className="section-title">
            <FiPercent />
            Budget Categories
          </h3>
          <Link to="/categories" className="btn btn-primary btn-sm">
            <FiPlus />
            Manage
          </Link>
        </div>

        {categoryData.length === 0 ? (
          <div className="empty-categories">
            <div className="empty-icon">
              <FiPieChart />
            </div>
            <h4>No categories yet</h4>
            <p>Start with the onboarding wizard to create your budget categories</p>
            <button 
              onClick={() => setShowOnboarding(true)}
              className="btn btn-primary"
            >
              <FiPlus />
              Start Setup
            </button>
          </div>
        ) : (
          <div className="category-grid">
            {categoryData.map((category) => (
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
                        <span className="percentage-badge">
                          {category.percentage.toFixed(1)}%
                        </span>
                        <span className="amount-text">
                          {formatCurrency(category.allocated_amount)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/payment/${category.id}`}
                    className="pay-button"
                  >
                    <FiCreditCard />
                    Pay
                  </Link>
                </div>

                <div className="category-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: `${category.spentPercentage}%`,
                        backgroundColor: category.spentPercentage > 90 ? '#ef4444' : 
                                       category.spentPercentage > 75 ? '#f59e0b' : '#10b981'
                      }}
                    ></div>
                  </div>
                  <div className="progress-labels">
                    <span className="spent-label">
                      Spent: {category.spentPercentage.toFixed(1)}% 
                      ({formatCurrency(category.spentAmount)})
                    </span>
                    <span className="remaining-label">
                      Remaining: {formatCurrency(category.current_balance)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      {budgetData.recentTransactions.length > 0 && (
        <div className="recent-transactions">
          <div className="section-header">
            <h3 className="section-title">Recent Activity</h3>
            <Link to="/transactions" className="view-all-link">
              View All
            </Link>
          </div>
          <div className="transaction-list">
            {budgetData.recentTransactions.slice(0, 3).map((transaction) => (
              <div key={transaction.id} className="transaction-item">
                <div 
                  className="transaction-category-dot"
                  style={{ backgroundColor: transaction.category_color }}
                ></div>
                <div className="transaction-details">
                  <span className="transaction-category">{transaction.category_name}</span>
                  <span className="transaction-date">
                    {new Date(transaction.created_at).toLocaleDateString()}
                  </span>
                </div>
                <span className="transaction-amount">
                  -{formatCurrency(transaction.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Enhanced Features Section */}
      {!showOnboarding && budgetData.categories.length > 0 && (
        <div className="enhanced-features-section">
          {/* Feature Toggle Controls */}
          <div className="features-controls">
            <h3 className="features-title">Enhanced Features</h3>
            <div className="feature-toggles">
              <button
                onClick={() => setShowSmartAlerts(!showSmartAlerts)}
                className={`feature-toggle ${showSmartAlerts ? 'active' : ''}`}
              >
                {showSmartAlerts ? <FiEye /> : <FiEyeOff />}
                Smart Alerts
              </button>
              <button
                onClick={() => setShowInsights(!showInsights)}
                className={`feature-toggle ${showInsights ? 'active' : ''}`}
              >
                {showInsights ? <FiEye /> : <FiEyeOff />}
                Insights
              </button>
              <button
                onClick={() => setShowExportTools(!showExportTools)}
                className={`feature-toggle ${showExportTools ? 'active' : ''}`}
              >
                {showExportTools ? <FiEye /> : <FiEyeOff />}
                Export Tools
              </button>
              <button
                onClick={() => setShowSavingsGoals(!showSavingsGoals)}
                className={`feature-toggle ${showSavingsGoals ? 'active' : ''}`}
              >
                {showSavingsGoals ? <FiEye /> : <FiEyeOff />}
                Savings Goals
              </button>
            </div>
          </div>

          {/* Smart Alerts */}
          {showSmartAlerts && (
            <SmartAlerts 
              budgetData={budgetData}
              onDismiss={(alertId) => console.log('Alert dismissed:', alertId)}
            />
          )}

          {/* Budget Insights */}
          {showInsights && (
            <BudgetInsights 
              budgetData={budgetData}
              transactionHistory={budgetData.recentTransactions || []}
            />
          )}

          {/* Export Tools */}
          {showExportTools && (
            <BudgetExport 
              budgetData={budgetData}
              transactionHistory={budgetData.recentTransactions || []}
            />
          )}

          {/* Savings Goals */}
          {showSavingsGoals && (
            <SavingsGoalsEnhanced 
              budgetData={budgetData}
              onGoalUpdate={(goals) => console.log('Goals updated:', goals)}
            />
          )}
        </div>
      )}

      {/* Onboarding Wizard */}
      {showOnboarding && (
        <OnboardingWizard onComplete={handleOnboardingComplete} />
      )}
    </div>
  );
};

export default Dashboard;