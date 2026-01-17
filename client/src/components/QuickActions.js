import React from 'react';
import { Link } from 'react-router-dom';

const QuickActions = ({ budgetData, onShowBudgetTemplate }) => {
  const quickActions = [
    {
      id: 'add-category',
      title: 'Add Category',
      description: 'Create a new budget category',
      icon: '📁',
      color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
      textColor: 'text-blue-800',
      link: '/categories'
    },
    {
      id: 'view-transactions',
      title: 'View Transactions',
      description: 'See your spending history',
      icon: '📊',
      color: 'bg-green-50 border-green-200 hover:bg-green-100',
      textColor: 'text-green-800',
      link: '/transactions'
    },
    {
      id: 'budget-template',
      title: 'Budget Templates',
      description: 'Use smart budgeting rules',
      icon: '🎯',
      color: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
      textColor: 'text-purple-800',
      action: onShowBudgetTemplate
    },
    {
      id: 'monthly-reset',
      title: 'Monthly Reset',
      description: 'Reset your monthly budget',
      icon: '🔄',
      color: 'bg-orange-50 border-orange-200 hover:bg-orange-100',
      textColor: 'text-orange-800',
      action: () => {
        if (window.confirm('Are you sure you want to reset your monthly budget?')) {
          // This would call the reset function
          console.log('Reset monthly budget');
        }
      }
    }
  ];

  // Filter actions based on current state
  const availableActions = quickActions.filter(action => {
    if (action.id === 'budget-template' && (!budgetData || budgetData.monthlySalary === 0)) {
      return false;
    }
    return true;
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">⚡ Quick Actions</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {availableActions.map(action => (
          <div key={action.id}>
            {action.link ? (
              <Link
                to={action.link}
                className={`block p-4 rounded-lg border-2 transition-all duration-200 ${action.color}`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">{action.icon}</div>
                  <h4 className={`font-semibold ${action.textColor} mb-1`}>
                    {action.title}
                  </h4>
                  <p className={`text-xs ${action.textColor} opacity-80`}>
                    {action.description}
                  </p>
                </div>
              </Link>
            ) : (
              <button
                onClick={action.action}
                className={`w-full p-4 rounded-lg border-2 transition-all duration-200 ${action.color}`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">{action.icon}</div>
                  <h4 className={`font-semibold ${action.textColor} mb-1`}>
                    {action.title}
                  </h4>
                  <p className={`text-xs ${action.textColor} opacity-80`}>
                    {action.description}
                  </p>
                </div>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;