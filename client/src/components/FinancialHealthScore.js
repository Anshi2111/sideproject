import React from 'react';

const FinancialHealthScore = ({ budgetData }) => {
  if (!budgetData || !budgetData.categories || budgetData.categories.length === 0) {
    return null;
  }

  const calculateHealthScore = () => {
    const { categories, summary, monthlySalary } = budgetData;
    let score = 0;
    let maxScore = 100;

    // Budget allocation score (20 points)
    const allocationRate = (summary.totalAllocated / monthlySalary) * 100;
    if (allocationRate >= 80) score += 20;
    else if (allocationRate >= 60) score += 15;
    else if (allocationRate >= 40) score += 10;
    else score += 5;

    // Savings rate score (30 points)
    const savingsCategories = categories.filter(cat => 
      cat.name.toLowerCase().includes('saving') || 
      cat.name.toLowerCase().includes('investment') ||
      cat.name.toLowerCase().includes('emergency')
    );
    const totalSavings = savingsCategories.reduce((sum, cat) => sum + cat.allocated_amount, 0);
    const savingsRate = (totalSavings / monthlySalary) * 100;
    
    if (savingsRate >= 20) score += 30;
    else if (savingsRate >= 15) score += 25;
    else if (savingsRate >= 10) score += 20;
    else if (savingsRate >= 5) score += 10;
    else score += 0;

    // Spending control score (25 points)
    const totalSpent = summary.totalAllocated - summary.totalRemaining;
    const spendingRate = summary.totalAllocated > 0 ? (totalSpent / summary.totalAllocated) * 100 : 0;
    
    if (spendingRate <= 70) score += 25;
    else if (spendingRate <= 85) score += 20;
    else if (spendingRate <= 95) score += 15;
    else if (spendingRate <= 100) score += 10;
    else score += 0;

    // Category balance score (15 points)
    const balancedCategories = categories.filter(cat => {
      const spent = cat.allocated_amount - cat.current_balance;
      const spentPercentage = cat.allocated_amount > 0 ? (spent / cat.allocated_amount) * 100 : 0;
      return spentPercentage <= 80;
    });
    const balanceRate = (balancedCategories.length / categories.length) * 100;
    
    if (balanceRate >= 80) score += 15;
    else if (balanceRate >= 60) score += 12;
    else if (balanceRate >= 40) score += 8;
    else score += 4;

    // Emergency fund score (10 points)
    const emergencyFund = categories.find(cat => 
      cat.name.toLowerCase().includes('emergency')
    );
    if (emergencyFund && emergencyFund.allocated_amount > 0) {
      const emergencyMonths = emergencyFund.allocated_amount / (monthlySalary * 0.7); // 70% of salary for expenses
      if (emergencyMonths >= 6) score += 10;
      else if (emergencyMonths >= 3) score += 7;
      else if (emergencyMonths >= 1) score += 4;
      else score += 2;
    }

    return Math.min(score, maxScore);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreGrade = (score) => {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B+';
    if (score >= 60) return 'B';
    if (score >= 50) return 'C+';
    if (score >= 40) return 'C';
    return 'D';
  };

  const getScoreMessage = (score) => {
    if (score >= 80) return 'Excellent financial health! Keep up the great work.';
    if (score >= 60) return 'Good financial habits. Room for improvement in some areas.';
    if (score >= 40) return 'Fair financial health. Consider reviewing your budget strategy.';
    return 'Needs attention. Focus on building better financial habits.';
  };

  const score = calculateHealthScore();
  const grade = getScoreGrade(score);
  const message = getScoreMessage(score);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">💪 Financial Health Score</h3>
        <div className="text-right">
          <div className={`text-3xl font-bold ${getScoreColor(score)}`}>
            {score}
          </div>
          <div className={`text-sm font-medium ${getScoreColor(score)}`}>
            Grade: {grade}
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className={`h-3 rounded-full transition-all duration-500 ${
              score >= 80 ? 'bg-green-500' :
              score >= 60 ? 'bg-yellow-500' :
              score >= 40 ? 'bg-orange-500' :
              'bg-red-500'
            }`}
            style={{ width: `${score}%` }}
          ></div>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-4">{message}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="text-center">
          <div className="font-semibold text-gray-900">Budget</div>
          <div className="text-gray-600">
            {((budgetData.summary.totalAllocated / budgetData.monthlySalary) * 100).toFixed(0)}%
          </div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-gray-900">Savings</div>
          <div className="text-gray-600">
            {(() => {
              const savingsCategories = budgetData.categories.filter(cat => 
                cat.name.toLowerCase().includes('saving') || 
                cat.name.toLowerCase().includes('investment') ||
                cat.name.toLowerCase().includes('emergency')
              );
              const totalSavings = savingsCategories.reduce((sum, cat) => sum + cat.allocated_amount, 0);
              return ((totalSavings / budgetData.monthlySalary) * 100).toFixed(0);
            })()}%
          </div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-gray-900">Spending</div>
          <div className="text-gray-600">
            {budgetData.summary.totalAllocated > 0 ? 
              (((budgetData.summary.totalAllocated - budgetData.summary.totalRemaining) / budgetData.summary.totalAllocated) * 100).toFixed(0) : 0}%
          </div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-gray-900">Categories</div>
          <div className="text-gray-600">
            {budgetData.categories.length}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialHealthScore;