import React, { useState, useEffect } from 'react';

const NotificationCenter = ({ budgetData }) => {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (!budgetData || !budgetData.categories) return;

    const newNotifications = [];
    const currentDate = new Date();
    const dayOfMonth = currentDate.getDate();

    // Check for overspending
    budgetData.categories.forEach(category => {
      const spent = category.allocated_amount - category.current_balance;
      const spentPercentage = category.allocated_amount > 0 ? (spent / category.allocated_amount) * 100 : 0;

      if (spentPercentage >= 100) {
        newNotifications.push({
          id: `overspend-${category.id}`,
          type: 'error',
          title: 'Budget Exceeded',
          message: `You've exceeded your ${category.name} budget by ₹${(spent - category.allocated_amount).toLocaleString()}`,
          icon: '⚠️',
          timestamp: new Date(),
          category: category.name
        });
      } else if (spentPercentage >= 80) {
        newNotifications.push({
          id: `warning-${category.id}`,
          type: 'warning',
          title: 'Budget Warning',
          message: `You've used ${spentPercentage.toFixed(0)}% of your ${category.name} budget`,
          icon: '⚡',
          timestamp: new Date(),
          category: category.name
        });
      }
    });

    // Monthly reset reminder
    if (dayOfMonth >= 25) {
      newNotifications.push({
        id: 'monthly-reset',
        type: 'info',
        title: 'Month End Approaching',
        message: 'Consider reviewing your spending and preparing for next month\'s budget',
        icon: '📅',
        timestamp: new Date()
      });
    }

    // Savings goal reminder
    const savingsCategories = budgetData.categories.filter(cat => 
      cat.name.toLowerCase().includes('saving') || 
      cat.name.toLowerCase().includes('investment')
    );
    
    if (savingsCategories.length === 0) {
      newNotifications.push({
        id: 'no-savings',
        type: 'info',
        title: 'Create Savings Goal',
        message: 'Consider creating a savings category to build your financial future',
        icon: '💰',
        timestamp: new Date()
      });
    }

    setNotifications(newNotifications);
  }, [budgetData]);

  const getNotificationStyle = (type) => {
    switch (type) {
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'info':
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const dismissNotification = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  if (notifications.length === 0) return null;

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none"
      >
        <div className="text-xl">🔔</div>
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {showNotifications && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <button
                onClick={() => setShowNotifications(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {notifications.map(notification => (
              <div
                key={notification.id}
                className={`p-4 border-b border-gray-100 ${getNotificationStyle(notification.type)}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="text-lg">{notification.icon}</div>
                  <div className="flex-1">
                    <h4 className="font-medium">{notification.title}</h4>
                    <p className="text-sm mt-1 opacity-90">{notification.message}</p>
                    <div className="text-xs mt-2 opacity-75">
                      {notification.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                  <button
                    onClick={() => dismissNotification(notification.id)}
                    className="text-gray-400 hover:text-gray-600 text-sm"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {notifications.length > 0 && (
            <div className="p-3 text-center border-t">
              <button
                onClick={() => setNotifications([])}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;