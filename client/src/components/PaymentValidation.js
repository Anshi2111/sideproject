import React, { useState, useEffect } from 'react';
import { FiShield, FiAlertCircle, FiCheckCircle, FiClock, FiDollarSign } from 'react-icons/fi';

const PaymentValidation = ({ amount, categoryId, budgetData, onValidationResult }) => {
  const [validationResult, setValidationResult] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (amount && categoryId && budgetData) {
      validatePayment();
    }
  }, [amount, categoryId, budgetData]);

  const validatePayment = async () => {
    setIsValidating(true);
    
    // Simulate validation delay for realistic UX
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const category = budgetData.categories.find(cat => cat.id === parseInt(categoryId));
    if (!category) {
      setValidationResult({
        status: 'error',
        message: 'Category not found',
        canProceed: false
      });
      setIsValidating(false);
      return;
    }

    const paymentAmount = parseFloat(amount);
    const currentBalance = category.current_balance;
    const spentSoFar = category.allocated_amount - currentBalance;
    const newBalance = currentBalance - paymentAmount;
    const newSpentAmount = spentSoFar + paymentAmount;
    const newSpentPercentage = (newSpentAmount / category.allocated_amount) * 100;

    // Get current date info for pace analysis
    const currentDate = new Date();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const daysPassed = currentDate.getDate();
    const monthProgress = daysPassed / daysInMonth;
    const expectedSpentPercentage = monthProgress * 100;

    let status = 'success';
    let message = 'Payment looks good!';
    let warnings = [];
    let canProceed = true;
    let suggestions = [];

    // Validation checks
    if (paymentAmount <= 0) {
      status = 'error';
      message = 'Payment amount must be greater than zero';
      canProceed = false;
    } else if (paymentAmount > currentBalance) {
      if (newSpentPercentage > 110) {
        status = 'error';
        message = `Payment exceeds budget by ₹${(paymentAmount - currentBalance).toLocaleString()}`;
        canProceed = false;
        suggestions.push('Consider reducing the payment amount');
        suggestions.push('Check if you can use a different category');
      } else {
        status = 'warning';
        message = `This will exceed your ${category.name} budget by ₹${(paymentAmount - currentBalance).toLocaleString()}`;
        warnings.push('Budget overage detected');
        suggestions.push('Consider if this expense is necessary');
      }
    } else if (newSpentPercentage > 90) {
      status = 'warning';
      message = `This payment will use ${newSpentPercentage.toFixed(1)}% of your ${category.name} budget`;
      warnings.push('High budget utilization');
      suggestions.push('Monitor remaining spending carefully');
    } else if (newSpentPercentage > expectedSpentPercentage + 30) {
      status = 'warning';
      message = 'You\'re spending faster than expected for this time of month';
      warnings.push('Ahead of spending pace');
      suggestions.push('Consider slowing down spending in this category');
    }

    // Large payment detection
    if (paymentAmount > category.allocated_amount * 0.3) {
      warnings.push('Large payment detected');
      suggestions.push('Verify this is a planned expense');
    }

    // Fraud detection patterns
    const suspiciousPatterns = [];
    
    // Round number check (potential fraud indicator)
    if (paymentAmount % 1000 === 0 && paymentAmount >= 5000) {
      suspiciousPatterns.push('Round number payment');
    }
    
    // Weekend large payment
    const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
    if (isWeekend && paymentAmount > category.allocated_amount * 0.5) {
      suspiciousPatterns.push('Large weekend payment');
    }

    if (suspiciousPatterns.length > 0) {
      warnings.push(...suspiciousPatterns);
      suggestions.push('Double-check payment details');
    }

    const result = {
      status,
      message,
      canProceed,
      warnings,
      suggestions,
      details: {
        category: category.name,
        currentBalance,
        newBalance,
        spentPercentage: newSpentPercentage,
        expectedSpentPercentage,
        remainingAfterPayment: Math.max(0, newBalance),
        daysRemaining: daysInMonth - daysPassed,
        averageDailyBudget: currentBalance / Math.max(1, daysInMonth - daysPassed)
      }
    };

    setValidationResult(result);
    setIsValidating(false);
    
    if (onValidationResult) {
      onValidationResult(result);
    }
  };

  const getStatusIcon = () => {
    if (isValidating) return <FiClock className="animate-spin text-blue-500" />;
    
    switch (validationResult?.status) {
      case 'success': return <FiCheckCircle className="text-green-500" />;
      case 'warning': return <FiAlertCircle className="text-yellow-500" />;
      case 'error': return <FiAlertCircle className="text-red-500" />;
      default: return <FiShield className="text-gray-500" />;
    }
  };

  const getStatusStyle = () => {
    switch (validationResult?.status) {
      case 'success': return 'border-green-200 bg-green-50';
      case 'warning': return 'border-yellow-200 bg-yellow-50';
      case 'error': return 'border-red-200 bg-red-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  if (!amount || !categoryId) return null;

  return (
    <div className="payment-validation-container">
      <div className={`validation-result ${getStatusStyle()}`}>
        <div className="validation-header">
          <div className="status-icon">
            {getStatusIcon()}
          </div>
          <div className="validation-message">
            <h4 className="validation-title">
              {isValidating ? 'Validating Payment...' : 'Payment Validation'}
            </h4>
            {validationResult && (
              <p className="validation-text">{validationResult.message}</p>
            )}
          </div>
          {validationResult && (
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="details-toggle"
            >
              {showDetails ? 'Hide' : 'Show'} Details
            </button>
          )}
        </div>

        {validationResult?.warnings && validationResult.warnings.length > 0 && (
          <div className="validation-warnings">
            <h5>Warnings:</h5>
            <ul>
              {validationResult.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        {validationResult?.suggestions && validationResult.suggestions.length > 0 && (
          <div className="validation-suggestions">
            <h5>Suggestions:</h5>
            <ul>
              {validationResult.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>
        )}

        {showDetails && validationResult?.details && (
          <div className="validation-details">
            <h5>Payment Analysis:</h5>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Category:</span>
                <span className="detail-value">{validationResult.details.category}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Current Balance:</span>
                <span className="detail-value">₹{validationResult.details.currentBalance.toLocaleString()}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">After Payment:</span>
                <span className="detail-value">₹{validationResult.details.newBalance.toLocaleString()}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Budget Used:</span>
                <span className="detail-value">{validationResult.details.spentPercentage.toFixed(1)}%</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Expected Usage:</span>
                <span className="detail-value">{validationResult.details.expectedSpentPercentage.toFixed(1)}%</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Days Remaining:</span>
                <span className="detail-value">{validationResult.details.daysRemaining} days</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Daily Budget Left:</span>
                <span className="detail-value">₹{validationResult.details.averageDailyBudget.toFixed(0)}</span>
              </div>
            </div>
          </div>
        )}

        {!validationResult?.canProceed && (
          <div className="validation-block">
            <FiAlertCircle className="text-red-500" />
            <span>Payment blocked due to validation errors</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentValidation;