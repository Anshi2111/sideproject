import React from 'react';

const MonthlySummary = ({ budgetData }) => {
  if (!budgetData || !budgetData.categories || budgetData.categories.length === 0) {
    return null;
  }

  const currentDate = new Date();
  const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
  const currentYear = currentDate.getFullYear();
  const daysInMonth = new Date(currentYear, currentDate.getMonth() + 1, 0).getDate();
  const daysPassed = currentDate.getDate();
  const daysRemaining = daysInMonth - daysPassed;
  const monthProgress = (daysPassed / daysInMonth) * 100;

  const totalSpent = budgetData.summary.totalAllocated - budgetData.summary.totalRemaining;
  const expectedSpending = (budgetData.summary.totalAllocated * monthProgress) / 100;
  const spendingVariance = totalSpent - expectedSpending;
  const isOverSpending = spendingVariance > 0;

  const dailyBudget = budgetData.summary.totalAllocated / daysInMonth;
  const remainingDailyBudget = budgetData.summary.totalRemaining / Math.max(daysRemaining, 1);

  const getTopSpendingCategories = () => {
    return budgetData.categories
      .map(cat => ({
        ...cat,
        spent: cat.allocated_amount - cat.current_balance,
        spentPercentage: cat.allocated_amount > 0 ? ((cat.allocated_amount - cat.current_balance) / cat.allocated_amount) * 100 : 0
      }))
      .filter(cat => cat.spent > 0)
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 3);
  };

  const topSpendingCategories = getTopSpendingCategories();

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">📅 {currentMonth} {currentYear} Summary</h3>
        <div className="text-sm text-gray-500">
          Day {daysPassed} of {daysInMonth}
        </div>
      </div>

      {/* Month Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Month Progress</span>
          <span>{monthProgress.toFixed(0)}% complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${monthProgress}%` }}
          ></div>
        </div>
        <div className="text-xs text-gray-500 mt-1">
          {daysRemaining} days remaining
        </div>
      </div>

      {/* Spending Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">
            ₹{totalSpent.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Spent</div>
          <div className="text-xs text-gray-500 mt-1">
            {budgetData.summary.totalAllocated > 0 ? 
              ((totalSpent / budgetData.summary.totalAllocated) * 100).toFixed(1) : 0}% of budget
          </div>
        </div>

        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <div className={`text-2xl font-bold ${isOverSpending ? 'text-red-600' : 'text-green-600'}`}>
            {isOverSpending ? '+' : ''}₹{Math.abs(spendingVariance).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">
            {isOverSpending ? 'Over Budget' : 'Under Budget'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            vs expected spending
          </div>
        </div>

        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            ₹{remainingDailyBudget.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Daily Budget Left</div>
          <div className="text-xs text-gray-500 mt-1">
            for remaining {daysRemaining} days
          </div>
        </div>
      </div>

      {/* Top Spending Categories */}
      {topSpendingCategories.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">Top Spending Categories</h4>
          <div className="space-y-3">
            {topSpendingCategories.map((category, index) => (
              <div key={category.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-xs font-medium">
                    {index + 1}
                  </div>
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: category.color }}
                  ></div>
                  <span className="font-medium text-gray-900">{category.name}</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">
                    ₹{category.spent.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500">
                    {category.spentPercentage.toFixed(0)}% of allocation
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insights */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start space-x-2">
          <div className="text-blue-600 text-lg">💡</div>
          <div>
            <h5 className="font-semibold text-blue-800 mb-1">Monthly Insight</h5>
            <p className="text-sm text-blue-700">
              {isOverSpending ? (
                `You're spending ${((spendingVariance / expectedSpending) * 100).toFixed(0)}% more than expected for this time of month. Consider reviewing your spending in high-expense categories.`
              ) : (
                `Great job! You're ${((Math.abs(spendingVariance) / expectedSpending) * 100).toFixed(0)}% under your expected spending. Keep up the good financial discipline.`
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlySummary;