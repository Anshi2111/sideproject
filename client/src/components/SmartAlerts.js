import React, { useState, useEffect } from 'react';
import { FiAlertTriangle, FiTrendingUp, FiTrendingDown, FiInfo, FiX, FiSettings } from 'react-icons/fi';

const SmartAlerts = ({ budgetData, onDismiss }) => {
  const [alerts, setAlerts] = useState([]);
  const [settings, setSettings] = useState({
    overspendingAlerts: true,
    budgetWarnings: true,
    savingsInsights: true,
    monthlyTips: true
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (!budgetData || !budgetData.categories) return;
    
    const newAlerts = [];
    const currentDate = new Date();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const daysPassed = currentDate.getDate();
    const monthProgress = daysPassed / daysInMonth;

    // Overspending alerts
    if (settings.overspendingAlerts) {
      budgetData.categories.forEach(category => {
        const spentPercentage = ((category.allocated_amount - category.current_balance) / category.allocated_amount) * 100;
        
        if (spentPercentage > 100) {
          newAlerts.push({
            id: `overspend-${category.id}`,
            type: 'error',
            title: `${category.name} Over Budget`,
            message: `You've exceeded your ${category.name} budget by ${(spentPercentage - 100).toFixed(1)}%`,
            action: 'Review spending',
            category: category.name
          });
        } else if (spentPercentage > 90) {
          newAlerts.push({
            id: `warning-${category.id}`,
            type: 'warning',
            title: `${category.name} Almost Depleted`,
            message: `Only ${(100 - spentPercentage).toFixed(1)}% remaining in ${category.name}`,
            action: 'Monitor closely',
            category: category.name
          });
        }
      });
    }

    // Budget pace warnings
    if (settings.budgetWarnings) {
      budgetData.categories.forEach(category => {
        const spentPercentage = ((category.allocated_amount - category.current_balance) / category.allocated_amount) * 100;
        const expectedSpending = monthProgress * 100;
        
        if (spentPercentage > expectedSpending + 20 && spentPercentage < 90) {
          newAlerts.push({
            id: `pace-${category.id}`,
            type: 'warning',
            title: `${category.name} Spending Too Fast`,
            message: `You're ${(spentPercentage - expectedSpending).toFixed(1)}% ahead of expected monthly pace`,
            action: 'Slow down spending',
            category: category.name
          });
        }
      });
    }

    // Savings insights
    if (settings.savingsInsights) {
      const savingsCategories = budgetData.categories.filter(cat => 
        cat.name.toLowerCase().includes('saving') || 
        cat.name.toLowerCase().includes('investment') ||
        cat.name.toLowerCase().includes('emergency')
      );
      
      if (savingsCategories.length > 0) {
        const totalSavingsAllocated = savingsCategories.reduce((sum, cat) => sum + cat.allocated_amount, 0);
        const totalSavingsUsed = savingsCategories.reduce((sum, cat) => sum + (cat.allocated_amount - cat.current_balance), 0);
        const savingsRate = (totalSavingsAllocated / budgetData.monthlySalary) * 100;
        
        if (savingsRate < 10) {
          newAlerts.push({
            id: 'low-savings',
            type: 'info',
            title: 'Low Savings Rate',
            message: `Your savings rate is ${savingsRate.toFixed(1)}%. Consider increasing to 20%+`,
            action: 'Increase savings',
            category: 'Savings'
          });
        } else if (totalSavingsUsed === 0 && daysPassed > 15) {
          newAlerts.push({
            id: 'unused-savings',
            type: 'success',
            title: 'Great Savings Discipline!',
            message: `You haven't touched your savings this month. Keep it up!`,
            action: 'Maintain discipline',
            category: 'Savings'
          });
        }
      }
    }

    // Monthly tips
    if (settings.monthlyTips && daysPassed <= 3) {
      const unallocatedAmount = budgetData.monthlySalary - budgetData.summary.totalAllocated;
      if (unallocatedAmount > 0) {
        newAlerts.push({
          id: 'unallocated-tip',
          type: 'info',
          title: 'Unallocated Budget',
          message: `You have ₹${unallocatedAmount.toLocaleString()} unallocated. Consider adding to savings or emergency fund`,
          action: 'Allocate funds',
          category: 'Budget'
        });
      }
    }

    setAlerts(newAlerts);
  }, [budgetData, settings]);

  const dismissAlert = (alertId) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    if (onDismiss) onDismiss(alertId);
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'error': return <FiAlertTriangle className="text-red-500" />;
      case 'warning': return <FiTrendingDown className="text-yellow-500" />;
      case 'success': return <FiTrendingUp className="text-green-500" />;
      default: return <FiInfo className="text-blue-500" />;
    }
  };

  const getAlertStyle = (type) => {
    switch (type) {
      case 'error': return 'border-red-200 bg-red-50';
      case 'warning': return 'border-yellow-200 bg-yellow-50';
      case 'success': return 'border-green-200 bg-green-50';
      default: return 'border-blue-200 bg-blue-50';
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div className="smart-alerts-container">
      <div className="alerts-header">
        <h3 className="alerts-title">
          <FiAlertTriangle />
          Smart Alerts ({alerts.length})
        </h3>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="settings-btn"
        >
          <FiSettings />
        </button>
      </div>

      {showSettings && (
        <div className="alerts-settings">
          <h4>Alert Preferences</h4>
          <div className="settings-grid">
            {Object.entries(settings).map(([key, value]) => (
              <label key={key} className="setting-item">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => setSettings(prev => ({ ...prev, [key]: e.target.checked }))}
                />
                <span>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="alerts-list">
        {alerts.map(alert => (
          <div key={alert.id} className={`alert-item ${getAlertStyle(alert.type)}`}>
            <div className="alert-content">
              <div className="alert-header">
                <div className="alert-icon">
                  {getAlertIcon(alert.type)}
                </div>
                <div className="alert-text">
                  <h4 className="alert-title">{alert.title}</h4>
                  <p className="alert-message">{alert.message}</p>
                </div>
                <button
                  onClick={() => dismissAlert(alert.id)}
                  className="dismiss-btn"
                >
                  <FiX />
                </button>
              </div>
              {alert.action && (
                <div className="alert-action">
                  <span className="action-text">{alert.action}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SmartAlerts;