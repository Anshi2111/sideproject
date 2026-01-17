import React, { useState } from 'react';
import { toast } from 'react-toastify';

const SavingsGoals = ({ budgetData, onCreateGoal, onUpdateGoal, onDeleteGoal }) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: '',
    linkedCategoryId: '',
    targetDate: '',
    description: ''
  });

  // Mock savings goals data - in real app, this would come from props or API
  const [savingsGoals] = useState([
    {
      id: 1,
      name: 'Emergency Fund',
      targetAmount: 100000,
      currentAmount: 25000,
      linkedCategoryId: 1,
      targetDate: '2024-12-31',
      description: '6 months of expenses',
      createdAt: '2024-01-01'
    },
    {
      id: 2,
      name: 'Vacation to Japan',
      targetAmount: 150000,
      currentAmount: 45000,
      linkedCategoryId: 2,
      targetDate: '2024-10-15',
      description: 'Dream vacation with family',
      createdAt: '2024-02-01'
    }
  ]);

  const handleCreateGoal = async () => {
    if (!newGoal.name || !newGoal.targetAmount) {
      toast.error('Please fill in goal name and target amount');
      return;
    }

    try {
      const goalData = {
        ...newGoal,
        targetAmount: parseFloat(newGoal.targetAmount),
        currentAmount: 0
      };

      // In real app, this would call the API
      // await onCreateGoal(goalData);
      
      toast.success('Savings goal created successfully!');
      setShowCreateForm(false);
      setNewGoal({
        name: '',
        targetAmount: '',
        linkedCategoryId: '',
        targetDate: '',
        description: ''
      });
    } catch (error) {
      console.error('Failed to create goal:', error);
      toast.error('Failed to create savings goal');
    }
  };

  const getProgressPercentage = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  const getLinkedCategoryName = (categoryId) => {
    if (!budgetData?.categories) return 'Unknown';
    const category = budgetData.categories.find(cat => cat.id === parseInt(categoryId));
    return category ? category.name : 'Unknown';
  };

  const getDaysRemaining = (targetDate) => {
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getGoalStatus = (current, target, targetDate) => {
    const progress = getProgressPercentage(current, target);
    const daysRemaining = getDaysRemaining(targetDate);
    
    if (progress >= 100) return { status: 'completed', color: 'green', text: 'Completed!' };
    if (daysRemaining < 0) return { status: 'overdue', color: 'red', text: 'Overdue' };
    if (daysRemaining <= 30) return { status: 'urgent', color: 'yellow', text: `${daysRemaining} days left` };
    return { status: 'on-track', color: 'blue', text: `${daysRemaining} days left` };
  };

  if (!budgetData || !budgetData.categories || budgetData.categories.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">🎯 Savings Goals</h3>
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🏦</div>
          <p className="text-gray-600">Create budget categories first</p>
          <p className="text-sm text-gray-500 mt-1">You need categories to link your savings goals</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">🎯 Savings Goals</h3>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
        >
          + Add Goal
        </button>
      </div>

      {savingsGoals.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🎯</div>
          <p className="text-gray-600">No savings goals yet</p>
          <p className="text-sm text-gray-500 mt-1">Create your first savings goal to start tracking progress</p>
        </div>
      ) : (
        <div className="space-y-4">
          {savingsGoals.map(goal => {
            const progress = getProgressPercentage(goal.currentAmount, goal.targetAmount);
            const status = getGoalStatus(goal.currentAmount, goal.targetAmount, goal.targetDate);
            
            return (
              <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{goal.name}</h4>
                    {goal.description && (
                      <p className="text-sm text-gray-600">{goal.description}</p>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    status.color === 'green' ? 'bg-green-100 text-green-800' :
                    status.color === 'red' ? 'bg-red-100 text-red-800' :
                    status.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {status.text}
                  </span>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>₹{goal.currentAmount.toLocaleString()} saved</span>
                    <span>₹{goal.targetAmount.toLocaleString()} goal</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        status.color === 'green' ? 'bg-green-500' :
                        status.color === 'red' ? 'bg-red-500' :
                        status.color === 'yellow' ? 'bg-yellow-500' :
                        'bg-blue-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{progress.toFixed(1)}% complete</span>
                    <span>Target: {new Date(goal.targetDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {goal.linkedCategoryId && (
                  <div className="text-sm text-gray-600">
                    Linked to: <span className="font-medium">{getLinkedCategoryName(goal.linkedCategoryId)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Goal Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Savings Goal</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Goal Name *
                </label>
                <input
                  type="text"
                  value={newGoal.name}
                  onChange={(e) => setNewGoal({...newGoal, name: e.target.value})}
                  placeholder="Emergency Fund"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Amount *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">₹</span>
                  <input
                    type="number"
                    value={newGoal.targetAmount}
                    onChange={(e) => setNewGoal({...newGoal, targetAmount: e.target.value})}
                    placeholder="100000"
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Link to Category (Optional)
                </label>
                <select
                  value={newGoal.linkedCategoryId}
                  onChange={(e) => setNewGoal({...newGoal, linkedCategoryId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a category</option>
                  {budgetData.categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  value={newGoal.targetDate}
                  onChange={(e) => setNewGoal({...newGoal, targetDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                  placeholder="What is this goal for?"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateGoal}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Create Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavingsGoals;