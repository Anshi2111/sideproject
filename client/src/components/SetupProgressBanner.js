import React from 'react';
import { FiArrowRight, FiCheckCircle } from 'react-icons/fi';

const SetupProgressBanner = ({ onContinueSetup, budgetData }) => {
  // Don't show if setup is complete
  if (budgetData?.monthlySalary > 0 && budgetData?.categories?.length > 0) {
    return null;
  }

  const hasIncome = budgetData?.monthlySalary > 0;
  const hasCategories = budgetData?.categories?.length > 0;
  
  let message = "Complete your setup to start tracking your finances";
  let progress = 0;
  
  if (hasIncome && hasCategories) {
    return null; // Setup complete
  } else if (hasIncome) {
    message = "Add budget categories to complete your setup";
    progress = 50;
  } else {
    message = "Set up your monthly income and budget categories";
    progress = 0;
  }

  return (
    <div className="setup-progress-banner">
      <div className="setup-progress-content">
        <div className="flex items-center gap-3">
          <div className="setup-progress-icon">
            {progress > 0 ? (
              <FiCheckCircle className="w-5 h-5" />
            ) : (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
          </div>
          <div className="flex-1">
            <div className="setup-progress-text">{message}</div>
            <div className="setup-progress-bar">
              <div 
                className="setup-progress-fill" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <button 
            onClick={onContinueSetup}
            className="setup-continue-btn"
          >
            Continue Setup
            <FiArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SetupProgressBanner;