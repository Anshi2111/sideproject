import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiTrendingDown, FiTarget, FiCalendar, FiDollarSign, FiPieChart } from 'react-icons/fi';

const BudgetInsights = ({ budgetData, transactionHistory = [] }) => {
  const [insights, setInsights] = useState([]);
  const [timeframe, setTimeframe] = useState('month'); // month, quarter, year

  useEffect(() => {
    if (!budgetData || !budgetData.categories) return;
    
    const newInsights = [];
    const currentDate = new Date();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const daysPassed = currentDate.getDate();
    const monthProgress = daysPassed / daysInMonth;

    // Spending velocity analysis
    const spendingVelocity = budgetData.categories.map(category => {
      const spentAmount = category.allocated_amount - category.current_balance;
      const spentPercentage = (spentAmount / category.allocated_amount) * 100;
      const expectedSpending = monthProgress * 100;
      const velocity = spentPercentage - expectedSpending;
      
      return {
        category: category.name,
        velocity,
        spentPercentage,
        expectedSpending,
        remaining: category.current_balance,
        color: category.color
      };
    });

    // Top spending categories
    const topSpenders = spendingVelocity
      .filter(item => item.velocity > 10)
      .sort((a, b) => b.velocity - a.velocity)
      .slice(0, 3);

    if (topSpenders.length > 0) {
      newInsights.push({
        id: 'top-spenders',
        type: 'warning',
        title: 'Fastest Spending Categories',
        data: topSpenders,
        description: 'Categories spending ahead of monthly pace'
      });
    }

    // Best performing categories
    const bestPerformers = spendingVelocity
      .filter(item => item.velocity < -5 && item.spentPercentage > 0)
      .sort((a, b) => a.velocity - b.velocity)
      .slice(0, 3);

    if (bestPerformers.length > 0) {
      newInsights.push({
        id: 'best-performers',
        type: 'success',
        title: 'Well-Controlled Categories',
        data: bestPerformers,
        description: 'Categories with disciplined spending'
      });
    }

    // Budget efficiency score
    const totalAllocated = budgetData.summary.totalAllocated;
    const totalSpent = budgetData.summary.totalSpent || 0;
    const efficiencyScore = totalAllocated > 0 ? ((totalAllocated - totalSpent) / totalAllocated) * 100 : 0;
    
    newInsights.push({
      id: 'efficiency-score',
      type: 'info',
      title: 'Budget Efficiency Score',
      score: efficiencyScore,
      description: `You've preserved ${efficiencyScore.toFixed(1)}% of your allocated budget`
    });

    // Projected month-end status
    const projections = budgetData.categories.map(category => {
      const spentAmount = category.allocated_amount - category.current_balance;
      const dailySpendRate = spentAmount / daysPassed;
      const projectedMonthSpend = dailySpendRate * daysInMonth;
      const projectedOverage = Math.max(0, projectedMonthSpend - category.allocated_amount);
      
      return {
        category: category.name,
        projectedOverage,
        projectedSpend: projectedMonthSpend,
        allocated: category.allocated_amount,
        color: category.color
      };
    });

    const categoriesAtRisk = projections.filter(p => p.projectedOverage > 0);
    if (categoriesAtRisk.length > 0) {
      newInsights.push({
        id: 'month-end-projection',
        type: 'warning',
        title: 'Month-End Risk Categories',
        data: categoriesAtRisk,
        description: 'Categories likely to exceed budget by month-end'
      });
    }

    // Savings opportunity
    const underutilizedCategories = budgetData.categories
      .filter(cat => {
        const spentPercentage = ((cat.allocated_amount - cat.current_balance) / cat.allocated_amount) * 100;
        return spentPercentage < 50 && daysPassed > 15;
      })
      .map(cat => ({
        category: cat.name,
        unutilized: cat.current_balance,
        percentage: ((cat.current_balance / cat.allocated_amount) * 100).toFixed(1)
      }));

    if (underutilizedCategories.length > 0) {
      const totalUnutilized = underutilizedCategories.reduce((sum, cat) => sum + cat.unutilized, 0);
      newInsights.push({
        id: 'savings-opportunity',
        type: 'success',
        title: 'Savings Opportunity',
        amount: totalUnutilized,
        data: underutilizedCategories,
        description: `₹${totalUnutilized.toLocaleString()} available from underutilized categories`
      });
    }

    setInsights(newInsights);
  }, [budgetData, timeframe]);

  const getInsightIcon = (type) => {
    switch (type) {
      case 'warning': return <FiTrendingDown className="text-yellow-500" />;
      case 'success': return <FiTrendingUp className="text-green-500" />;
      case 'info': return <FiTarget className="text-blue-500" />;
      default: return <FiPieChart className="text-gray-500" />;
    }
  };

  const getInsightStyle = (type) => {
    switch (type) {
      case 'warning': return 'border-yellow-200 bg-yellow-50';
      case 'success': return 'border-green-200 bg-green-50';
      case 'info': return 'border-blue-200 bg-blue-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className="budget-insights-container">
      <div className="insights-header">
        <h3 className="insights-title">
          <FiTarget />
          Budget Insights
        </h3>
        <select
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value)}
          className="timeframe-select"
        >
          <option value="month">This Month</option>
          <option value="quarter">This Quarter</option>
          <option value="year">This Year</option>
        </select>
      </div>

      <div className="insights-grid">
        {insights.map(insight => (
          <div key={insight.id} className={`insight-card ${getInsightStyle(insight.type)}`}>
            <div className="insight-header">
              <div className="insight-icon">
                {getInsightIcon(insight.type)}
              </div>
              <h4 className="insight-title">{insight.title}</h4>
            </div>
            
            <p className="insight-description">{insight.description}</p>
            
            {insight.score !== undefined && (
              <div className="score-display">
                <span className="score-value">{insight.score.toFixed(1)}%</span>
                <div className="score-bar">
                  <div 
                    className="score-fill"
                    style={{ width: `${Math.min(100, insight.score)}%` }}
                  ></div>
                </div>
              </div>
            )}
            
            {insight.amount && (
              <div className="amount-display">
                <FiDollarSign />
                <span className="amount-value">₹{insight.amount.toLocaleString()}</span>
              </div>
            )}
            
            {insight.data && (
              <div className="insight-data">
                {insight.data.slice(0, 3).map((item, index) => (
                  <div key={index} className="data-item">
                    <div 
                      className="category-dot"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="category-name">{item.category}</span>
                    {item.velocity !== undefined && (
                      <span className="velocity-value">
                        {item.velocity > 0 ? '+' : ''}{item.velocity.toFixed(1)}%
                      </span>
                    )}
                    {item.projectedOverage && (
                      <span className="overage-value">
                        +₹{item.projectedOverage.toLocaleString()}
                      </span>
                    )}
                    {item.percentage && (
                      <span className="percentage-value">
                        {item.percentage}% unused
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BudgetInsights;