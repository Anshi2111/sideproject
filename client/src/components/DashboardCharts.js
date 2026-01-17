import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const DashboardCharts = ({ budgetData }) => {
  if (!budgetData || !budgetData.categories || budgetData.categories.length === 0) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Allocation</h3>
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-2">📊</div>
              <p>No categories yet</p>
              <p className="text-sm">Create categories to see allocation chart</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending Overview</h3>
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-2">📈</div>
              <p>No spending data yet</p>
              <p className="text-sm">Make some transactions to see spending chart</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Prepare data for allocation pie chart
  const allocationData = {
    labels: budgetData.categories.map(cat => cat.name),
    datasets: [
      {
        label: 'Allocated Amount',
        data: budgetData.categories.map(cat => cat.allocated_amount),
        backgroundColor: budgetData.categories.map(cat => cat.color || '#3B82F6'),
        borderColor: budgetData.categories.map(cat => cat.color || '#3B82F6'),
        borderWidth: 2,
      },
    ],
  };

  // Prepare data for spending comparison bar chart
  const spendingData = {
    labels: budgetData.categories.map(cat => cat.name),
    datasets: [
      {
        label: 'Allocated',
        data: budgetData.categories.map(cat => cat.allocated_amount),
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
      {
        label: 'Spent',
        data: budgetData.categories.map(cat => cat.allocated_amount - cat.current_balance),
        backgroundColor: 'rgba(239, 68, 68, 0.6)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
      },
      {
        label: 'Remaining',
        data: budgetData.categories.map(cat => cat.current_balance),
        backgroundColor: 'rgba(16, 185, 129, 0.6)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.label}: ₹${context.parsed.toLocaleString()}`;
          }
        }
      }
    },
  };

  const barOptions = {
    ...chartOptions,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '₹' + value.toLocaleString();
          }
        }
      }
    },
  };

  const doughnutOptions = {
    ...chartOptions,
    cutout: '60%',
    plugins: {
      ...chartOptions.plugins,
      tooltip: {
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ₹${context.parsed.toLocaleString()} (${percentage}%)`;
          }
        }
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Category Allocation Doughnut Chart */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Category Allocation</h3>
          <div className="text-sm text-gray-500">
            Total: ₹{budgetData.summary?.totalAllocated?.toLocaleString() || '0'}
          </div>
        </div>
        <div className="h-64">
          <Doughnut data={allocationData} options={doughnutOptions} />
        </div>
      </div>

      {/* Spending Overview Bar Chart */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Spending Overview</h3>
          <div className="text-sm text-gray-500">
            Spent: ₹{(budgetData.summary?.totalAllocated - budgetData.summary?.totalRemaining)?.toLocaleString() || '0'}
          </div>
        </div>
        <div className="h-64">
          <Bar data={spendingData} options={barOptions} />
        </div>
      </div>
    </div>
  );
};

export default DashboardCharts;