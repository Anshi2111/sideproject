import React, { useState, useEffect } from 'react';
import { FiTarget, FiTrendingUp, FiCalendar, FiDollarSign, FiPlus, FiEdit3, FiTrash2 } from 'react-icons/fi';

const SavingsGoalsEnhanced = ({ budgetData, onGoalUpdate }) => {
  const [goals, setGoals] = useState([]);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: '',
    currentAmount: 0,
    targetDate: '',
    category: 'savings',
    priority: 'medium'
  });

  useEffect(() => {
    // Load goals from localStorage or initialize with sample goals
    const savedGoals = localStorage.getItem('savingsGoals');
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    } else {
      // Initialize with sample goals based on budget data
      initializeSampleGoals();
    }
  }, [budgetData]);

  const initializeSampleGoals = () => {
    if (!budgetData || !budgetData.monthlySalary) return;
    
    const sampleGoals = [
      {
        id: 1,
        name: 'Emergency Fund',
        targetAmount: budgetData.monthlySalary * 6,
        currentAmount: budgetData.monthlySalary * 1.5,
        targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        category: 'emergency',
        priority: 'high',
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        name: 'Vacation Fund',
        targetAmount: budgetData.monthlySalary * 2,
        currentAmount: budgetData.monthlySalary * 0.3,
        targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        category: 'lifestyle',
        priority: 'medium',
        createdAt: new Date().toISOString()
      }
    ];
    
    setGoals(sampleGoals);
    localStorage.setItem('savingsGoals', JSON.stringify(sampleGoals));
  };

  const saveGoals = (updatedGoals) => {
    setGoals(updatedGoals);
    localStorage.setItem('savingsGoals', JSON.stringify(updatedGoals));
    if (onGoalUpdate) onGoalUpdate(updatedGoals);
  };

  const addGoal = () => {
    if (!newGoal.name || !newGoal.targetAmount || !newGoal.targetDate) return;
    
    const goal = {
      ...newGoal,
      id: Date.now(),
      targetAmount: parseFloat(newGoal.targetAmount),
      currentAmount: parseFloat(newGoal.currentAmount) || 0,
      createdAt: new Date().toISOString()
    };
    
    const updatedGoals = [...goals, goal];
    saveGoals(updatedGoals);
    
    setNewGoal({
      name: '',
      targetAmount: '',
      currentAmount: 0,
      targetDate: '',
      category: 'savings',
      priority: 'medium'
    });
    setShowAddGoal(false);
  };

  const updateGoalProgress = (goalId, amount) => {
    const updatedGoals = goals.map(goal => 
      goal.id === goalId 
        ? { ...goal, currentAmount: Math.max(0, goal.currentAmount + amount) }
        : goal
    );
    saveGoals(updatedGoals);
  };

  const deleteGoal = (goalId) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      const updatedGoals = goals.filter(goal => goal.id !== goalId);
      saveGoals(updatedGoals);
    }
  };

  const calculateProgress = (goal) => {
    return Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
  };

  const calculateTimeRemaining = (targetDate) => {
    const now = new Date();
    const target = new Date(targetDate);
    const diffTime = target - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day';
    if (diffDays < 30) return `${diffDays} days`;
    if (diffDays < 365) return `${Math.ceil(diffDays / 30)} months`;
    return `${Math.ceil(diffDays / 365)} years`;
  };

  const getSuggestedMonthlyContribution = (goal) => {
    const now = new Date();
    const target = new Date(goal.targetDate);
    const monthsRemaining = Math.max(1, (target - now) / (1000 * 60 * 60 * 24 * 30));
    const remainingAmount = goal.targetAmount - goal.currentAmount;
    return remainingAmount / monthsRemaining;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="savings-goals-enhanced">
      <div className="goals-header">
        <h3 className="goals-title">
          <FiTarget />
          Savings Goals ({goals.length})
        </h3>
        <button
          onClick={() => setShowAddGoal(!showAddGoal)}
          className="add-goal-btn"
        >
          <FiPlus />
          Add Goal
        </button>
      </div>

      {/* Add Goal Form */}
      {showAddGoal && (
        <div className="add-goal-form">
          <h4>Create New Goal</h4>
          <div className="goal-form-grid">
            <div className="form-group">
              <label>Goal Name</label>
              <input
                type="text"
                value={newGoal.name}
                onChange={(e) => setNewGoal(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Emergency Fund"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Target Amount</label>
              <input
                type="number"
                value={newGoal.targetAmount}
                onChange={(e) => setNewGoal(prev => ({ ...prev, targetAmount: e.target.value }))}
                placeholder="50000"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Current Amount</label>
              <input
                type="number"
                value={newGoal.currentAmount}
                onChange={(e) => setNewGoal(prev => ({ ...prev, currentAmount: e.target.value }))}
                placeholder="0"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Target Date</label>
              <input
                type="date"
                value={newGoal.targetDate}
                onChange={(e) => setNewGoal(prev => ({ ...prev, targetDate: e.target.value }))}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={newGoal.category}
                onChange={(e) => setNewGoal(prev => ({ ...prev, category: e.target.value }))}
                className="form-input"
              >
                <option value="emergency">Emergency Fund</option>
                <option value="savings">General Savings</option>
                <option value="investment">Investment</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="education">Education</option>
                <option value="travel">Travel</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                value={newGoal.priority}
                onChange={(e) => setNewGoal(prev => ({ ...prev, priority: e.target.value }))}
                className="form-input"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button onClick={addGoal} className="btn btn-primary">
              Create Goal
            </button>
            <button onClick={() => setShowAddGoal(false)} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Goals List */}
      <div className="goals-list">
        {goals.length === 0 ? (
          <div className="empty-goals">
            <FiTarget className="empty-icon" />
            <h4>No Savings Goals Yet</h4>
            <p>Create your first savings goal to start tracking your progress</p>
          </div>
        ) : (
          <div className="goals-grid">
            {goals.map(goal => {
              const progress = calculateProgress(goal);
              const timeRemaining = calculateTimeRemaining(goal.targetDate);
              const suggestedContribution = getSuggestedMonthlyContribution(goal);
              
              return (
                <div key={goal.id} className="goal-card">
                  <div className="goal-header">
                    <div className="goal-info">
                      <h4 className="goal-name">{goal.name}</h4>
                      <span className={`priority-badge ${getPriorityColor(goal.priority)}`}>
                        {goal.priority} priority
                      </span>
                    </div>
                    <div className="goal-actions">
                      <button
                        onClick={() => updateGoalProgress(goal.id, 1000)}
                        className="action-btn add"
                        title="Add ₹1000"
                      >
                        <FiPlus />
                      </button>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="action-btn delete"
                        title="Delete goal"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>

                  <div className="goal-progress">
                    <div className="progress-info">
                      <span className="current-amount">
                        {formatCurrency(goal.currentAmount)}
                      </span>
                      <span className="target-amount">
                        of {formatCurrency(goal.targetAmount)}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="progress-percentage">
                      {progress.toFixed(1)}% complete
                    </div>
                  </div>

                  <div className="goal-details">
                    <div className="detail-item">
                      <FiCalendar />
                      <span>{timeRemaining} remaining</span>
                    </div>
                    <div className="detail-item">
                      <FiTrendingUp />
                      <span>Suggest: {formatCurrency(suggestedContribution)}/month</span>
                    </div>
                    <div className="detail-item">
                      <FiDollarSign />
                      <span>{formatCurrency(goal.targetAmount - goal.currentAmount)} to go</span>
                    </div>
                  </div>

                  {progress >= 100 && (
                    <div className="goal-completed">
                      🎉 Goal Achieved! Congratulations!
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavingsGoalsEnhanced;