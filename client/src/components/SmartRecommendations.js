import React from 'react';

const SmartRecommendations = ({ budgetData }) => {
  if (!budgetData || !budgetData.categories || budgetData.categories.length === 0) {
    return null;
  }

  const generateRecommendations = () => {
    const recommendations = [];
    const { categories, summary, monthlySalary } = budgetData;

    // Check for overspending categories
    categories.forEach(category => {
      const spent = category.allocated_amount - category.current_balance;
      const spentPercentage = (spent / category.allocated_amount) * 100;

      if (spentPercentage >= 100) {
        recommendations.push({
          type: 'danger',
          icon: '⚠️',
          title: `${category.name} Budget Exceeded`,
          message: `You've spent ₹${spent.toLocaleString()} out of ₹${category.allocated_amount.toLocaleString()}. Consider reviewing your spending in this category.`,
          action: 'Review Spending'
        });
      } else if (spentPercentage >= 80) {
        recommendations.push({
          type: 'warning',
          icon: '⚡',
          title: `${category.name} Near Limit`,
          message: `You've used ${spentPercentage.toFixed(0)}% of your ${category.name} budget. You have ₹${category.current_balance.toLocaleString()} remaining.`,
          action: 'Monitor Closely'
        });
      }
    });

    // Check savings rate
    const savingsCategories = categories.filter(cat => 
      cat.name.toLowerCase().includes('saving') || 
      cat.name.toLowerCase().includes('investment') ||
      cat.name.toLowerCase().includes('emergency')
    );
    
    if (savingsCategories.length > 0) {
      const totalSavingsAllocated = savingsCategories.reduce((sum, cat) => sum + cat.allocated_amount, 0);
      const savingsRate = (totalSavingsAllocated / monthlySalary) * 100;
      
      if (savingsRate < 10) {
        recommendations.push({
          type: 'info',
          icon: '💡',
          title: 'Boost Your Savings',
          message: `Your current savings rate is ${savingsRate.toFixed(1)}%. Financial experts recommend saving at least 20% of your income.`,
          action: 'Increase Savings'
        });
      } else if (savingsRate >= 20) {
        recommendations.push({
          type: 'success',
          icon: '🎉',
          title: 'Excellent Savings Rate!',
          message: `You're saving ${savingsRate.toFixed(1)}% of your income. Keep up the great work!`,
          action: 'Keep It Up'
        });
      }
    } else {
      recommendations.push({
        type: 'info',
        icon: '🏦',
        title: 'Create a Savings Category',
        message: 'Consider creating a dedicated savings or emergency fund category to build financial security.',
        action: 'Add Savings Goal'
      });
    }

    // Check for balanced spending
    const totalSpent = summary.totalAllocated - summary.totalRemaining;
    const spendingRate = (totalSpent / summary.totalAllocated) * 100;
    
    if (spendingRate < 50) {
      recommendations.push({
        type: 'success',
        icon: '✅',
        title: 'Great Budget Control',
        message: `You've only spent ${spendingRate.toFixed(0)}% of your allocated budget. You're doing great at controlling expenses!`,
        action: 'Stay on Track'
      });
    }

    // Check unallocated funds
    if (summary.unallocated > 0) {
      const unallocatedPercentage = (summary.unallocated / monthlySalary) * 100;
      if (unallocatedPercentage > 10) {
        recommendations.push({
          type: 'info',
          icon: '📊',
          title: 'Unallocated Funds Available',
          message: `You have ₹${summary.unallocated.toLocaleString()} (${unallocatedPercentage.toFixed(0)}%) unallocated. Consider assigning this to savings or other categories.`,
          action: 'Allocate Funds'
        });
      }
    }

    return recommendations.slice(0, 4); // Show max 4 recommendations
  };

  const recommendations = generateRecommendations();

  if (recommendations.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Insights for You</h3>
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🎯</div>
          <p className="text-gray-600">You're doing great! No specific recommendations at the moment.</p>
          <p className="text-sm text-gray-500 mt-1">Keep tracking your expenses and we'll provide personalized insights.</p>
        </div>
      </div>
    );
  }

  const getRecommendationStyle = (type) => {
    switch (type) {
      case 'danger':
        return 'border-l-4 border-red-500 bg-red-50';
      case 'warning':
        return 'border-l-4 border-yellow-500 bg-yellow-50';
      case 'success':
        return 'border-l-4 border-green-500 bg-green-50';
      case 'info':
      default:
        return 'border-l-4 border-blue-500 bg-blue-50';
    }
  };

  const getTextColor = (type) => {
    switch (type) {
      case 'danger':
        return 'text-red-800';
      case 'warning':
        return 'text-yellow-800';
      case 'success':
        return 'text-green-800';
      case 'info':
      default:
        return 'text-blue-800';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Insights for You</h3>
      <div className="space-y-4">
        {recommendations.map((rec, index) => (
          <div key={index} className={`p-4 rounded-lg ${getRecommendationStyle(rec.type)}`}>
            <div className="flex items-start space-x-3">
              <div className="text-xl">{rec.icon}</div>
              <div className="flex-1">
                <h4 className={`font-medium ${getTextColor(rec.type)}`}>
                  {rec.title}
                </h4>
                <p className={`text-sm mt-1 ${getTextColor(rec.type)} opacity-90`}>
                  {rec.message}
                </p>
                <div className="mt-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTextColor(rec.type)} bg-white bg-opacity-50`}>
                    {rec.action}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SmartRecommendations;