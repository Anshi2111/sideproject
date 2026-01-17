import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { getIconForCategory, getColorForCategory } from '../utils/categoryIcons';

const OnboardingWizard = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false); // Add submission state
  const [formData, setFormData] = useState({
    monthlyIncome: '',
    budgetingMethod: '', // '50-30-20', 'conservative', 'balanced', 'custom'
    selectedCategories: [],
    savingsGoals: [],
    fixedExpenses: ''
  });

  const budgetingMethods = {
    '50-30-20': {
      name: '50-30-20 Rule',
      description: 'The classic approach: 50% needs, 30% wants, 20% savings',
      icon: '📊',
      subtitle: 'Perfect for beginners',
      mainCategories: {
        needs: { name: 'Needs', percentage: 50, color: '#EF4444' },
        wants: { name: 'Wants', percentage: 30, color: '#F59E0B' },
        savings: { name: 'Savings & Investments', percentage: 20, color: '#10B981' }
      },
      categories: [
        { name: 'Housing & Utilities', percentage: 25, type: 'needs', color: '#EF4444' },
        { name: 'Food & Groceries', percentage: 15, type: 'needs', color: '#F97316' },
        { name: 'Transportation', percentage: 10, type: 'needs', color: '#8B5CF6' },
        { name: 'Entertainment', percentage: 15, type: 'wants', color: '#EC4899' },
        { name: 'Shopping & Dining', percentage: 10, type: 'wants', color: '#06B6D4' },
        { name: 'Personal Care', percentage: 5, type: 'wants', color: '#84CC16' },
        { name: 'Emergency Fund', percentage: 10, type: 'savings', color: '#10B981' },
        { name: 'Investments', percentage: 10, type: 'savings', color: '#3B82F6' },
      ]
    },
    'conservative': {
      name: 'Conservative Saver',
      description: 'Focus on building wealth: 40% needs, 30% wants, 30% savings',
      icon: '🏦',
      subtitle: 'For serious savers',
      mainCategories: {
        needs: { name: 'Essential Needs', percentage: 40, color: '#EF4444' },
        wants: { name: 'Lifestyle Wants', percentage: 30, color: '#F59E0B' },
        savings: { name: 'Wealth Building', percentage: 30, color: '#10B981' }
      },
      categories: [
        { name: 'Housing & Utilities', percentage: 20, type: 'needs', color: '#EF4444' },
        { name: 'Food & Groceries', percentage: 12, type: 'needs', color: '#F97316' },
        { name: 'Transportation', percentage: 8, type: 'needs', color: '#8B5CF6' },
        { name: 'Entertainment', percentage: 12, type: 'wants', color: '#EC4899' },
        { name: 'Shopping & Dining', percentage: 10, type: 'wants', color: '#06B6D4' },
        { name: 'Personal Care', percentage: 8, type: 'wants', color: '#84CC16' },
        { name: 'Emergency Fund', percentage: 15, type: 'savings', color: '#10B981' },
        { name: 'Investments', percentage: 15, type: 'savings', color: '#3B82F6' },
      ]
    },
    'balanced': {
      name: 'Balanced Lifestyle',
      description: 'Enjoy life while saving: 45% needs, 35% wants, 20% savings',
      icon: '⚖️',
      subtitle: 'Best of both worlds',
      mainCategories: {
        needs: { name: 'Essential Needs', percentage: 45, color: '#EF4444' },
        wants: { name: 'Lifestyle & Fun', percentage: 35, color: '#F59E0B' },
        savings: { name: 'Future Planning', percentage: 20, color: '#10B981' }
      },
      categories: [
        { name: 'Housing & Utilities', percentage: 22, type: 'needs', color: '#EF4444' },
        { name: 'Food & Groceries', percentage: 13, type: 'needs', color: '#F97316' },
        { name: 'Transportation', percentage: 10, type: 'needs', color: '#8B5CF6' },
        { name: 'Entertainment', percentage: 15, type: 'wants', color: '#EC4899' },
        { name: 'Shopping & Dining', percentage: 12, type: 'wants', color: '#06B6D4' },
        { name: 'Personal Care', percentage: 8, type: 'wants', color: '#84CC16' },
        { name: 'Emergency Fund', percentage: 10, type: 'savings', color: '#10B981' },
        { name: 'Investments', percentage: 10, type: 'savings', color: '#3B82F6' },
      ]
    },
    'custom': {
      name: 'Custom Budget',
      description: 'Create your own categories and allocations',
      icon: '🛠️',
      subtitle: 'Full control',
      mainCategories: {},
      categories: []
    }
  };

  const commonSavingsGoals = [
    { name: 'Emergency Fund', target: 100000, description: '6 months of expenses' },
    { name: 'Vacation Fund', target: 50000, description: 'Dream vacation' },
    { name: 'New Phone', target: 25000, description: 'Upgrade device' },
    { name: 'Home Down Payment', target: 500000, description: 'Future home' },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step === 1 && !formData.monthlyIncome) {
      toast.error('Please enter your monthly income');
      return;
    }
    if (step === 2 && !formData.budgetingMethod) {
      toast.error('Please select a budgeting method');
      return;
    }
    if (step === 3 && formData.budgetingMethod !== 'custom' && formData.selectedCategories.length === 0) {
      // Auto-select categories for non-custom methods
      const method = budgetingMethods[formData.budgetingMethod];
      const categoriesWithAmounts = method.categories.map(cat => ({
        ...cat,
        allocatedAmount: Math.round((parseFloat(formData.monthlyIncome) * cat.percentage) / 100)
      }));
      setFormData(prev => ({ ...prev, selectedCategories: categoriesWithAmounts }));
    }
    setStep(step + 1);
  };

  const handleComplete = async () => {
    // Prevent double submission
    if (isSubmitting) {
      console.log('⚠️ Submission already in progress, ignoring duplicate request');
      return;
    }

    try {
      setIsSubmitting(true);
      console.log('🎯 ATOMIC onboarding completion using dedicated API endpoint');
      
      let categoriesToCreate = [];
      
      if (formData.budgetingMethod !== 'custom') {
        const selectedMethod = budgetingMethods[formData.budgetingMethod];
        const totalPercentage = selectedMethod.categories.reduce((sum, cat) => sum + cat.percentage, 0);
        
        if (Math.abs(totalPercentage - 100) > 0.1) {
          throw new Error(`Template validation failed: Total percentage is ${totalPercentage}%, should be 100%`);
        }
        
        console.log(`✅ Template validation passed: ${totalPercentage}%`);
        
        // Create categories with EXACT amounts shown in UI
        categoriesToCreate = selectedMethod.categories.map(cat => {
          const exactAmount = Math.round((parseFloat(formData.monthlyIncome) * cat.percentage) / 100);
          console.log(`📋 Will create: ${cat.name} = ${cat.percentage}% = ₹${exactAmount}`);
          return {
            name: cat.name,
            percentage: cat.percentage,
            allocatedAmount: exactAmount,
            color: cat.color,
            type: cat.type
          };
        });
        
        // Final validation: ensure total doesn't exceed income
        const totalAmount = categoriesToCreate.reduce((sum, cat) => sum + cat.allocatedAmount, 0);
        const actualPercentage = (totalAmount / parseFloat(formData.monthlyIncome)) * 100;
        
        if (actualPercentage > 100.1) {
          // Adjust the largest category to ensure we don't exceed 100%
          const largestCategory = categoriesToCreate.reduce((max, cat) => 
            cat.allocatedAmount > max.allocatedAmount ? cat : max
          );
          const excess = totalAmount - parseFloat(formData.monthlyIncome);
          largestCategory.allocatedAmount -= excess;
          
          console.log(`⚠️ Adjusted ${largestCategory.name} by -₹${excess} to prevent over-allocation`);
        }
        
        console.log('📊 FINAL categories to create:');
        categoriesToCreate.forEach(cat => {
          console.log(`  • ${cat.name}: ${cat.percentage}% = ₹${cat.allocatedAmount}`);
        });
      }
      
      const onboardingData = {
        monthlyIncome: parseFloat(formData.monthlyIncome),
        budgetingMethod: formData.budgetingMethod,
        categories: categoriesToCreate,
        savingsGoals: formData.savingsGoals,
        fixedExpenses: parseFloat(formData.fixedExpenses) || 0,
        completedAt: new Date().toISOString(),
        isCompleteReset: true,
        requestId: `atomic_onboarding_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      // Final validation of category amounts
      if (onboardingData.categories && onboardingData.categories.length > 0) {
        const totalAmount = onboardingData.categories.reduce((sum, cat) => sum + cat.allocatedAmount, 0);
        const totalPercentage = (totalAmount / onboardingData.monthlyIncome) * 100;
        
        if (totalPercentage > 100.1) {
          throw new Error(`Budget over-allocation detected: ${totalPercentage.toFixed(1)}%. This should never happen.`);
        }
        
        console.log(`✅ ATOMIC validation passed: ${totalPercentage.toFixed(1)}% (₹${totalAmount.toLocaleString()})`);
      }

      console.log('🎯 Completing ATOMIC onboarding with validated data:', onboardingData);
      await onComplete(onboardingData);
      
    } catch (error) {
      console.error('❌ ATOMIC onboarding completion failed:', error);
      alert(`Setup failed: ${error.message}\n\nPlease try again.`);
    } finally {
      // Reset submission state with a delay to prevent rapid re-submission
      setTimeout(() => {
        setIsSubmitting(false);
      }, 2000);
    }
  };

  const toggleSavingsGoal = (goal) => {
    const exists = formData.savingsGoals.find(g => g.name === goal.name);
    if (exists) {
      setFormData(prev => ({
        ...prev,
        savingsGoals: prev.savingsGoals.filter(g => g.name !== goal.name)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        savingsGoals: [...prev.savingsGoals, goal]
      }));
    }
  };

  const renderStep1 = () => (
    <div className="onboarding-step">
      <div className="step-header">
        <div className="step-icon">💰</div>
        <h1>What's your monthly income?</h1>
        <p>This helps us create a personalized budget for you</p>
      </div>
      
      <div className="step-content">
        <div className="income-input">
          <label>Monthly Income</label>
          <div className="currency-input">
            <span className="currency-symbol">₹</span>
            <input
              type="number"
              value={formData.monthlyIncome}
              onChange={(e) => handleInputChange('monthlyIncome', e.target.value)}
              placeholder="50,000"
              className="income-field"
            />
          </div>
          <p className="input-help">Include salary, freelance income, and other regular sources</p>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="onboarding-step">
      <div className="step-header">
        <div className="step-icon">🎯</div>
        <h1>Choose your budgeting approach</h1>
        <p>We'll set up categories based on your preferred method</p>
      </div>
      
      <div className="step-content">
        <div className="method-grid">
          {Object.entries(budgetingMethods).map(([key, method]) => (
            <div
              key={key}
              onClick={() => handleInputChange('budgetingMethod', key)}
              className={`method-card ${formData.budgetingMethod === key ? 'selected' : ''}`}
            >
              <div className="method-icon">{method.icon}</div>
              <h3>{method.name}</h3>
              <p className="method-subtitle">{method.subtitle}</p>
              <p className="method-description">{method.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => {
    const selectedMethod = budgetingMethods[formData.budgetingMethod];
    const monthlyIncome = parseFloat(formData.monthlyIncome || 0);
    
    return (
      <div className="onboarding-step">
        <div className="step-header">
          <div className="step-icon">📁</div>
          <h1>Your budget breakdown</h1>
          <p>See how your money will be allocated using the {selectedMethod.name}</p>
        </div>
        
        <div className="step-content">
          {formData.budgetingMethod === 'custom' ? (
            <div className="custom-categories">
              <p>You can create custom categories after setup</p>
              <div className="placeholder-card">
                <div className="placeholder-icon">🛠️</div>
                <p>Custom categories will be available in the dashboard</p>
              </div>
            </div>
          ) : (
            <div className="budget-breakdown">
              {/* Main Categories Summary */}
              <div className="main-categories-summary">
                <h3>Main Budget Allocation</h3>
                <div className="main-categories-grid">
                  {Object.entries(selectedMethod.mainCategories).map(([key, mainCat]) => (
                    <div key={key} className="main-category-card">
                      <div className="main-category-header">
                        <div 
                          className="main-category-icon"
                          style={{ backgroundColor: mainCat.color }}
                        >
                          {key === 'needs' ? '🏠' : key === 'wants' ? '🎯' : '💰'}
                        </div>
                        <div className="main-category-info">
                          <h4>{mainCat.name}</h4>
                          <div className="main-category-allocation">
                            <span className="main-percentage">{mainCat.percentage}%</span>
                            <span className="main-amount">
                              ₹{Math.round(monthlyIncome * mainCat.percentage / 100).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed Categories Breakdown */}
              <div className="detailed-breakdown">
                <h3>Detailed Category Breakdown</h3>
                
                {Object.entries(selectedMethod.mainCategories).map(([mainType, mainCat]) => {
                  const subCategories = selectedMethod.categories.filter(cat => cat.type === mainType);
                  
                  return (
                    <div key={mainType} className="category-group">
                      <div className="category-group-header">
                        <div 
                          className="group-indicator"
                          style={{ backgroundColor: mainCat.color }}
                        ></div>
                        <h4>{mainCat.name} ({mainCat.percentage}%)</h4>
                        <span className="group-total">
                          ₹{Math.round(monthlyIncome * mainCat.percentage / 100).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="subcategories-list">
                        {subCategories.map((category, index) => (
                          <div key={index} className="subcategory-item">
                            <div className="subcategory-info">
                              <div 
                                className="subcategory-icon"
                                style={{ backgroundColor: category.color }}
                              >
                                {getIconForCategory(category.name)}
                              </div>
                              <span className="subcategory-name">{category.name}</span>
                            </div>
                            <div className="subcategory-allocation">
                              <span className="subcategory-percentage">{category.percentage}%</span>
                              <span className="subcategory-amount">
                                ₹{Math.round(monthlyIncome * category.percentage / 100).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Total Verification */}
              <div className="total-verification">
                <div className="verification-row">
                  <span className="verification-label">Total Allocation:</span>
                  <span className="verification-percentage">100%</span>
                  <span className="verification-amount">₹{monthlyIncome.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderStep4 = () => (
    <div className="onboarding-step">
      <div className="step-header">
        <div className="step-icon">🎯</div>
        <h1>Set your savings goals</h1>
        <p>Choose goals to stay motivated (you can add more later)</p>
      </div>
      
      <div className="step-content">
        <div className="goals-grid">
          {commonSavingsGoals.map((goal, index) => (
            <div
              key={index}
              onClick={() => toggleSavingsGoal(goal)}
              className={`goal-card ${formData.savingsGoals.find(g => g.name === goal.name) ? 'selected' : ''}`}
            >
              <div className="goal-info">
                <h4>{goal.name}</h4>
                <p>{goal.description}</p>
                <span className="goal-amount">₹{goal.target.toLocaleString()}</span>
              </div>
              <div className="goal-checkbox">
                {formData.savingsGoals.find(g => g.name === goal.name) ? '✓' : '+'}
              </div>
            </div>
          ))}
        </div>
        
        <div className="skip-option">
          <p>You can skip this step and add goals later</p>
        </div>
      </div>
    </div>
  );

  const renderStep5 = () => {
    // Final safety check before allowing completion
    const canComplete = () => {
      if (formData.budgetingMethod === 'custom') return true;
      
      const selectedMethod = budgetingMethods[formData.budgetingMethod];
      if (!selectedMethod || !selectedMethod.categories) return false;
      
      const totalPercentage = selectedMethod.categories.reduce((sum, cat) => sum + cat.percentage, 0);
      return Math.abs(totalPercentage - 100) <= 0.1; // Allow small rounding tolerance
    };
    
    const isValidSetup = canComplete();
    const selectedMethod = budgetingMethods[formData.budgetingMethod];
    const monthlyIncome = parseFloat(formData.monthlyIncome);
    
    return (
      <div className="onboarding-step">
        <div className="step-header">
          <div className="step-icon">🎉</div>
          <h1>You're all set!</h1>
          <p>Review your complete budget setup and start your financial journey</p>
        </div>
        
        <div className="step-content">
          <div className="setup-summary">
            <div className="summary-section">
              <h3>Monthly Income</h3>
              <p className="summary-value">₹{monthlyIncome.toLocaleString()}</p>
            </div>
            
            <div className="summary-section">
              <h3>Budgeting Method</h3>
              <p className="summary-value">{selectedMethod?.name}</p>
            </div>
            
            {formData.budgetingMethod !== 'custom' && selectedMethod.mainCategories && (
              <div className="summary-section">
                <h3>Budget Allocation</h3>
                <div className="final-allocation-summary">
                  {Object.entries(selectedMethod.mainCategories).map(([key, mainCat]) => (
                    <div key={key} className="final-main-category">
                      <div className="final-category-header">
                        <span className="final-category-name">{mainCat.name}</span>
                        <div className="final-category-values">
                          <span className="final-percentage">{mainCat.percentage}%</span>
                          <span className="final-amount">
                            ₹{Math.round(monthlyIncome * mainCat.percentage / 100).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="final-subcategories">
                        {selectedMethod.categories
                          .filter(cat => cat.type === key)
                          .map((subCat, index) => (
                            <div key={index} className="final-subcategory">
                              <span className="final-sub-name">• {subCat.name}</span>
                              <div className="final-sub-values">
                                <span className="final-sub-percentage">{subCat.percentage}%</span>
                                <span className="final-sub-amount">
                                  ₹{Math.round(monthlyIncome * subCat.percentage / 100).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {formData.savingsGoals.length > 0 && (
              <div className="summary-section">
                <h3>Savings Goals</h3>
                <p className="summary-value">{formData.savingsGoals.length} goals selected</p>
              </div>
            )}
          </div>
          
          {!isValidSetup && (
            <div className="validation-error">
              <p>⚠️ Setup validation failed. Please go back and check your selections.</p>
            </div>
          )}
          
          <div className="next-steps">
            <h3>What happens next?</h3>
            <ul>
              <li>✅ Your dashboard will show the exact budget structure above</li>
              <li>✅ Each category will have the allocated percentage and amount</li>
              <li>✅ You can start making UPI payments from each category</li>
              <li>✅ Track your spending against your planned budget</li>
            </ul>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-container">
        {/* Progress Bar */}
        <div className="onboarding-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${(step / 5) * 100}%` }}
            ></div>
          </div>
          <div className="progress-text">
            Step {step} of 5
          </div>
        </div>

        {/* Step Content */}
        <div className="onboarding-content">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
          {step === 5 && renderStep5()}
        </div>

        {/* Navigation */}
        <div className="onboarding-navigation">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="nav-button secondary"
            >
              ← Previous
            </button>
          )}
          
          <div className="nav-spacer"></div>
          
          {step < 5 ? (
            <button
              onClick={handleNext}
              className="nav-button primary"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={
                isSubmitting || // Disable when submitting
                (formData.budgetingMethod !== 'custom' && 
                Math.abs(budgetingMethods[formData.budgetingMethod]?.categories?.reduce((sum, cat) => sum + cat.percentage, 0) - 100) > 0.1)
              }
              className={`nav-button primary complete ${
                isSubmitting ? 'disabled' : // Show disabled state when submitting
                (formData.budgetingMethod !== 'custom' && 
                Math.abs(budgetingMethods[formData.budgetingMethod]?.categories?.reduce((sum, cat) => sum + cat.percentage, 0) - 100) > 0.1)
                  ? 'disabled' : ''
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="spinner"></div>
                  Setting up...
                </>
              ) : (
                'Complete Setup 🎉'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;