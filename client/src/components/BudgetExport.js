import React, { useState } from 'react';
import { FiDownload, FiFileText, FiCalendar, FiSettings } from 'react-icons/fi';

const BudgetExport = ({ budgetData, transactionHistory = [] }) => {
  const [exportFormat, setExportFormat] = useState('csv');
  const [exportType, setExportType] = useState('budget');
  const [dateRange, setDateRange] = useState('month');
  const [isExporting, setIsExporting] = useState(false);

  const generateCSV = (data, headers) => {
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');
    
    return csvContent;
  };

  const generateJSON = (data) => {
    return JSON.stringify(data, null, 2);
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportBudgetData = () => {
    if (!budgetData || !budgetData.categories) return;

    const currentDate = new Date();
    const timestamp = currentDate.toISOString().split('T')[0];
    
    const budgetExportData = budgetData.categories.map(category => {
      const spentAmount = category.allocated_amount - category.current_balance;
      const spentPercentage = ((spentAmount / category.allocated_amount) * 100).toFixed(2);
      
      return {
        'Category': category.name,
        'Allocated Amount': category.allocated_amount,
        'Current Balance': category.current_balance,
        'Spent Amount': spentAmount,
        'Spent Percentage': `${spentPercentage}%`,
        'Monthly Salary': budgetData.monthlySalary,
        'Allocation Percentage': ((category.allocated_amount / budgetData.monthlySalary) * 100).toFixed(2) + '%',
        'Export Date': timestamp
      };
    });

    // Add summary row
    budgetExportData.push({
      'Category': 'TOTAL SUMMARY',
      'Allocated Amount': budgetData.summary.totalAllocated,
      'Current Balance': budgetData.summary.totalRemaining,
      'Spent Amount': budgetData.summary.totalSpent || 0,
      'Spent Percentage': budgetData.summary.totalAllocated > 0 ? 
        (((budgetData.summary.totalSpent || 0) / budgetData.summary.totalAllocated) * 100).toFixed(2) + '%' : '0%',
      'Monthly Salary': budgetData.monthlySalary,
      'Allocation Percentage': ((budgetData.summary.totalAllocated / budgetData.monthlySalary) * 100).toFixed(2) + '%',
      'Export Date': timestamp
    });

    const headers = ['Category', 'Allocated Amount', 'Current Balance', 'Spent Amount', 'Spent Percentage', 'Monthly Salary', 'Allocation Percentage', 'Export Date'];
    
    if (exportFormat === 'csv') {
      const csvContent = generateCSV(budgetExportData, headers);
      downloadFile(csvContent, `budget-export-${timestamp}.csv`, 'text/csv');
    } else {
      const jsonContent = generateJSON({
        exportDate: timestamp,
        monthlySalary: budgetData.monthlySalary,
        summary: budgetData.summary,
        categories: budgetExportData
      });
      downloadFile(jsonContent, `budget-export-${timestamp}.json`, 'application/json');
    }
  };

  const exportTransactionData = () => {
    if (!transactionHistory || transactionHistory.length === 0) {
      alert('No transaction data available to export');
      return;
    }

    const currentDate = new Date();
    const timestamp = currentDate.toISOString().split('T')[0];
    
    const transactionExportData = transactionHistory.map(transaction => ({
      'Date': new Date(transaction.created_at).toLocaleDateString(),
      'Category': transaction.category_name,
      'Amount': transaction.amount,
      'Description': transaction.description || '',
      'Payment Method': transaction.payment_method || 'UPI',
      'Transaction ID': transaction.id,
      'Export Date': timestamp
    }));

    const headers = ['Date', 'Category', 'Amount', 'Description', 'Payment Method', 'Transaction ID', 'Export Date'];
    
    if (exportFormat === 'csv') {
      const csvContent = generateCSV(transactionExportData, headers);
      downloadFile(csvContent, `transactions-export-${timestamp}.csv`, 'text/csv');
    } else {
      const jsonContent = generateJSON({
        exportDate: timestamp,
        totalTransactions: transactionHistory.length,
        transactions: transactionExportData
      });
      downloadFile(jsonContent, `transactions-export-${timestamp}.json`, 'application/json');
    }
  };

  const exportFullReport = () => {
    if (!budgetData) return;

    const currentDate = new Date();
    const timestamp = currentDate.toISOString().split('T')[0];
    
    const fullReport = {
      exportDate: timestamp,
      reportType: 'Full Budget Report',
      period: dateRange,
      user: {
        monthlySalary: budgetData.monthlySalary,
        totalAllocated: budgetData.summary.totalAllocated,
        totalSpent: budgetData.summary.totalSpent || 0,
        totalRemaining: budgetData.summary.totalRemaining,
        unallocated: budgetData.monthlySalary - budgetData.summary.totalAllocated
      },
      categories: budgetData.categories.map(category => {
        const spentAmount = category.allocated_amount - category.current_balance;
        return {
          name: category.name,
          allocatedAmount: category.allocated_amount,
          currentBalance: category.current_balance,
          spentAmount: spentAmount,
          spentPercentage: ((spentAmount / category.allocated_amount) * 100).toFixed(2),
          allocationPercentage: ((category.allocated_amount / budgetData.monthlySalary) * 100).toFixed(2),
          color: category.color
        };
      }),
      recentTransactions: transactionHistory.slice(0, 10),
      insights: {
        budgetUtilization: budgetData.summary.totalAllocated > 0 ? 
          (((budgetData.summary.totalSpent || 0) / budgetData.summary.totalAllocated) * 100).toFixed(2) : 0,
        savingsRate: budgetData.monthlySalary > 0 ? 
          (((budgetData.monthlySalary - (budgetData.summary.totalSpent || 0)) / budgetData.monthlySalary) * 100).toFixed(2) : 0
      }
    };

    const jsonContent = generateJSON(fullReport);
    downloadFile(jsonContent, `full-budget-report-${timestamp}.json`, 'application/json');
  };

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      switch (exportType) {
        case 'budget':
          exportBudgetData();
          break;
        case 'transactions':
          exportTransactionData();
          break;
        case 'full':
          exportFullReport();
          break;
        default:
          exportBudgetData();
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="budget-export-container">
      <div className="export-header">
        <h3 className="export-title">
          <FiDownload />
          Export Data
        </h3>
      </div>

      <div className="export-options">
        <div className="option-group">
          <label className="option-label">
            <FiFileText />
            Export Type
          </label>
          <select
            value={exportType}
            onChange={(e) => setExportType(e.target.value)}
            className="export-select"
          >
            <option value="budget">Budget Overview</option>
            <option value="transactions">Transaction History</option>
            <option value="full">Full Report</option>
          </select>
        </div>

        <div className="option-group">
          <label className="option-label">
            <FiSettings />
            Format
          </label>
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            className="export-select"
          >
            <option value="csv">CSV (Excel)</option>
            <option value="json">JSON</option>
          </select>
        </div>

        <div className="option-group">
          <label className="option-label">
            <FiCalendar />
            Period
          </label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="export-select"
          >
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      <div className="export-preview">
        <h4>Export Preview</h4>
        <div className="preview-info">
          {exportType === 'budget' && (
            <p>Budget data for {budgetData?.categories?.length || 0} categories</p>
          )}
          {exportType === 'transactions' && (
            <p>Transaction history ({transactionHistory.length} records)</p>
          )}
          {exportType === 'full' && (
            <p>Complete budget report with insights and analysis</p>
          )}
        </div>
      </div>

      <button
        onClick={handleExport}
        disabled={isExporting || !budgetData}
        className="export-btn"
      >
        {isExporting ? (
          <>
            <div className="spinner"></div>
            Exporting...
          </>
        ) : (
          <>
            <FiDownload />
            Export {exportFormat.toUpperCase()}
          </>
        )}
      </button>

      <div className="export-info">
        <p className="info-text">
          Exported files contain your budget data and can be opened in Excel, Google Sheets, or any text editor.
        </p>
      </div>
    </div>
  );
};

export default BudgetExport;