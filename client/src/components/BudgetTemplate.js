import React, { useState } from 'react';
import { toast } from 'react-toastify';

const BudgetTemplate = ({ monthlySalary, onApplyTemplate, onClose }) => {
  const [selectedTemplate, setSelectedTemplate] = useState('50-30-20');
  const [customCategories, setCustomCategories] = useState([]);
  const [step, setStep] = useState(1); // 1: Select template, 2: Customize categories

  const templates = {
    '50-30-20': {
      name: '50-30-20 Rule',
      description: 'The classic budgeting rule: 50% needs, 30% wants, 20% savings',
      icon: '📊',
      categories: [
        { name: 'Housing & Utilities', percentage: 25, color: '#EF4444', type: 'needs' },
        { name: 'Food & Groceries', percentage: 15, color: '#F59E0B', type: 'needs' },
        { name: 'Transportation', percentage: 10, color: '#8B5CF6', type: 'needs' },
        { name: 'Entertainment', percentage: 15, color: '#EC4899', type: 'wants' },
        { name: 'Shopping & Dining', percentage: 10, color: '#06B6D4', type: 'wants' },
        { name: 'Personal Care', percentage: 5, color: '#84CC16', type: 'wants' },
        { name: 'Emergency Fund', percentage: 10, color: '#10B981', type: 'savings' },
        { name: 'Investments', percentage: 10, color: '#3B82F6', type: 'savings' },
      ]
    },
    'conservative': {
      name: 'Conservative Saver',
      description: 'For those who prioritize savings: 40% needs, 30% wants, 30% savings',
      icon: '🏦',
      categories: [
        { name: 'Housing & Utilities', percentage: 20, color: '#EF4444', type: 'needs' },
        { name: 'Food & Groceries', percentage: 12, color: '#F59E0B', type: 'needs' },
        { name: 'Transportation', percentage: 8, color: '#8B5CF6', type: 'needs' },
        { name: 'Entertainment', percentage: 12, color: '#EC4899', type: 'wants' },
        { name: 'Shopping & Dining', percentage: 10, color: '#06B6D4', type: 'wants' },
        { name: 'Personal Care', percentage: 8, color: '#84CC16', type: 'wants' },
        { name: 'Emergency Fund', percentage: 15, color: '#10B981', type: 'savings' },
        { name: 'Investments', percentage: 15, color: '#3B82F6', type: 'savings' },
      ]
    },
    'balanced': {
      name: 'Balanced Lifestyle',
      description: 'Balanced approach: 45% needs, 35% wants, 20% savings',
      icon: '⚖️',
      categories: [
        { name: 'Housing & Utilities', percentage: 22, color: '#EF4444', type: 'needs' },
        { name: 'Food & Groceries', percentage: 13, color: '#F59E0B', type: 'needs' },
        { name: 'Transportation', percentage: 10, color: '#8B5CF6', type: 'needs' },
        { name: 'Entertainment', percentage: 15, color: '#EC4899', type: 'wants' },
        { name: 'Shopping & Dining', percentage: 12, color: '#06B6D4', type: 'wants' },
        { name: 'Personal Care', percentage: 8, color: '#84CC16', type: 'wants' },
        { name: 'Emergency Fund', percentage: 10, color: '#10B981', type: 'savings' },
        { name: 'Investments', percentage: 10, color: '#3B82F6', type: 'savings' },
      ]
    }
  };

  const handleTemplateSelect = (templateKey) => {
    setSelectedTemplate(templateKey);
    const template = templates[templateKey];
    const categoriesWithAmounts = template.categories.map(cat => ({
      ...cat,
      allocatedAmount: Math.round((monthlySalary * cat.percentage) / 100)
    }));
    setCustomCategories(categoriesWithAmounts);
    setStep(2);
  };

  const handleCategoryChange = (index, field, value) => {
    const updated = [...customCategories];
    if (field === 'allocatedAmount') {
      updated[index][field] = parseFloat(value) || 0;
      updated[index].percentage = ((updated[index][field] / monthlySalary) * 100).toFixed(1);
    } else {
      updated[index][field] = value;
    }
    setCustomCategories(updated);
  };

  const handleApplyTemplate = async () => {
    try {
      const totalAllocated = customCategories.reduce((sum, cat) => sum + cat.allocatedAmount, 0);
      
      if (totalAllocated > monthlySalary) {
        toast.error('Total allocation cannot exceed monthly salary');
        return;
      }

      await onApplyTemplate(customCategories);
      toast.success('Budget template applied successfully!');
      onClose();
    } catch (error) {
      console.error('Failed to apply template:', error);
      toast.error('Failed to apply template. Please try again.');
    }
  };

  const getTotalByType = (type) => {
    return customCategories
      .filter(cat => cat.type === type)
      .reduce((sum, cat) => sum + cat.allocatedAmount, 0);
  };

  const getTotalPercentageByType = (type) => {
    return customCategories
      .filter(cat => cat.type === type)
      .reduce((sum, cat) => sum + parseFloat(cat.percentage), 0);
  };

  if (step === 1) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Choose Budget Template</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="mb-6">
            <p className="text-gray-600">
              Get started quickly with a proven budgeting template. You can customize it in the next step.
            </p>
            <div className="mt-2 text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
              💡 Your monthly salary: ₹{monthlySalary.toLocaleString()}
            </div>
          </div>

          <div className="space-y-4">
            {Object.entries(templates).map(([key, template]) => (
              <div
                key={key}
                onClick={() => handleTemplateSelect(key)}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                  selectedTemplate === key 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div className="text-3xl">{template.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                    <p className="text-gray-600 text-sm mt-1">{template.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                        Needs: {template.categories.filter(c => c.type === 'needs').reduce((s, c) => s + c.percentage, 0)}%
                      </span>
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                        Wants: {template.categories.filter(c => c.type === 'wants').reduce((s, c) => s + c.percentage, 0)}%
                      </span>
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        Savings: {template.categories.filter(c => c.type === 'savings').reduce((s, c) => s + c.percentage, 0)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Customize Your Budget</h2>
            <p className="text-gray-600">Template: {templates[selectedTemplate].name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <h3 className="font-semibold text-red-800">Needs</h3>
            <p className="text-2xl font-bold text-red-900">₹{getTotalByType('needs').toLocaleString()}</p>
            <p className="text-sm text-red-600">{getTotalPercentageByType('needs').toFixed(1)}%</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <h3 className="font-semibold text-yellow-800">Wants</h3>
            <p className="text-2xl font-bold text-yellow-900">₹{getTotalByType('wants').toLocaleString()}</p>
            <p className="text-sm text-yellow-600">{getTotalPercentageByType('wants').toFixed(1)}%</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h3 className="font-semibold text-green-800">Savings</h3>
            <p className="text-2xl font-bold text-green-900">₹{getTotalByType('savings').toLocaleString()}</p>
            <p className="text-sm text-green-600">{getTotalPercentageByType('savings').toFixed(1)}%</p>
          </div>
        </div>

        {/* Categories List */}
        <div className="space-y-3 mb-6">
          {customCategories.map((category, index) => (
            <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: category.color }}
              ></div>
              <div className="flex-1">
                <input
                  type="text"
                  value={category.name}
                  onChange={(e) => handleCategoryChange(index, 'name', e.target.value)}
                  className="font-medium bg-transparent border-none outline-none w-full"
                />
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">₹</span>
                <input
                  type="number"
                  value={category.allocatedAmount}
                  onChange={(e) => handleCategoryChange(index, 'allocatedAmount', e.target.value)}
                  className="w-24 px-2 py-1 border border-gray-300 rounded text-right"
                />
                <span className="text-sm text-gray-500 w-12">
                  {category.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Total Summary */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-6">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-blue-800">Total Allocated:</span>
            <span className="text-xl font-bold text-blue-900">
              ₹{customCategories.reduce((sum, cat) => sum + cat.allocatedAmount, 0).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center mt-1">
            <span className="text-sm text-blue-600">Remaining:</span>
            <span className="text-sm text-blue-600">
              ₹{(monthlySalary - customCategories.reduce((sum, cat) => sum + cat.allocatedAmount, 0)).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex justify-between">
          <button
            onClick={() => setStep(1)}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            ← Back to Templates
          </button>
          <div className="space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyTemplate}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Apply Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetTemplate;