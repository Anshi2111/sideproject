import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBudget } from '../contexts/BudgetContext';
import { upiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import PaymentValidation from '../components/PaymentValidation';
import { 
  FiCreditCard, 
  FiCheck, 
  FiX, 
  FiArrowLeft,
  FiAlertCircle,
  FiExternalLink,
  FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-toastify';

const Payment = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const { getCategoryById, recordTransaction } = useBudget();

  const [category, setCategory] = useState(null);
  const [step, setStep] = useState('form'); // form, confirm, success
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    upiId: '',
    payeeName: '',
    upiApp: 'phonepe'
  });
  const [paymentLink, setPaymentLink] = useState('');
  const [upiApps, setUpiApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);

  useEffect(() => {
    const cat = getCategoryById(categoryId);
    if (!cat) {
      toast.error('Category not found');
      navigate('/categories');
      return;
    }
    setCategory(cat);
    loadUpiApps();
  }, [categoryId, getCategoryById, navigate]);

  const loadUpiApps = async () => {
    try {
      const response = await upiService.getApps();
      setUpiApps(response.data.apps);
    } catch (error) {
      console.error('Failed to load UPI apps:', error);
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

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (amount > category.current_balance) {
      toast.error('Insufficient balance in category');
      return;
    }

    if (!formData.upiId) {
      toast.error('Please enter UPI ID');
      return;
    }

    try {
      setLoading(true);
      const response = await upiService.generateLink({
        categoryId: category.id,
        amount,
        upiId: formData.upiId,
        payeeName: formData.payeeName,
        description: formData.description,
        upiApp: formData.upiApp
      });

      setPaymentLink(response.data.paymentLink);
      setStep('confirm');
    } catch (error) {
      console.error('Failed to generate payment link:', error);
      toast.error(error.response?.data?.error || 'Failed to generate payment link');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentRedirect = () => {
    // Open UPI app
    window.location.href = paymentLink;
  };

  const handlePaymentSuccess = async () => {
    try {
      setLoading(true);
      
      const result = await recordTransaction({
        categoryId: category.id,
        amount: parseFloat(formData.amount),
        description: formData.description,
        upiId: formData.upiId,
        payeeName: formData.payeeName
      });

      if (result.success) {
        setStep('success');
      }
    } catch (error) {
      console.error('Failed to record transaction:', error);
      toast.error('Failed to record transaction');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentFailure = () => {
    setStep('form');
    toast.error('Payment was not completed. Please try again.');
  };

  const resetForm = () => {
    setFormData({
      amount: '',
      description: '',
      upiId: '',
      payeeName: '',
      upiApp: 'phonepe'
    });
    setPaymentLink('');
    setStep('form');
  };

  if (!category) {
    return <LoadingSpinner text="Loading category..." />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/categories')}
          className="btn btn-secondary btn-sm"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Make Payment</h1>
          <p className="text-gray-600">
            From: <span className="font-medium">{category.name}</span>
          </p>
        </div>
      </div>

      {/* Category Info */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div 
                className="w-6 h-6 rounded-full"
                style={{ backgroundColor: category.color }}
              ></div>
              <div>
                <h3 className="font-semibold text-gray-900">{category.name}</h3>
                <p className="text-sm text-gray-600">Available Balance</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(category.current_balance)}
              </p>
              <p className="text-sm text-gray-500">
                of {formatCurrency(category.allocated_amount)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Form */}
      {step === 'form' && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Payment Details</h3>
          </div>
          <div className="card-body">
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Amount */}
              <div>
                <label className="form-label">Amount *</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  className="form-input"
                  placeholder="0.00"
                  min="0.01"
                  max={category.current_balance}
                  step="0.01"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">
                  Maximum: {formatCurrency(category.current_balance)}
                </p>
              </div>

              {/* Payment Validation */}
              {formData.amount && (
                <PaymentValidation
                  amount={formData.amount}
                  categoryId={categoryId}
                  budgetData={{ categories: [category], monthlySalary: category.allocated_amount * 4 }} // Simplified for validation
                  onValidationResult={setValidationResult}
                />
              )}

              {/* UPI ID */}
              <div>
                <label className="form-label">UPI ID *</label>
                <input
                  type="text"
                  value={formData.upiId}
                  onChange={(e) => setFormData(prev => ({ ...prev, upiId: e.target.value }))}
                  className="form-input"
                  placeholder="example@upi"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">
                  Enter the UPI ID of the recipient
                </p>
              </div>

              {/* Payee Name */}
              <div>
                <label className="form-label">Payee Name</label>
                <input
                  type="text"
                  value={formData.payeeName}
                  onChange={(e) => setFormData(prev => ({ ...prev, payeeName: e.target.value }))}
                  className="form-input"
                  placeholder="Recipient name (optional)"
                />
              </div>

              {/* Description */}
              <div>
                <label className="form-label">Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="form-input"
                  placeholder="Payment description (optional)"
                />
              </div>

              {/* UPI App Selection */}
              <div>
                <label className="form-label">Preferred UPI App</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {upiApps.filter(app => app.popular).map(app => (
                    <label
                      key={app.id}
                      className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                        formData.upiApp === app.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="upiApp"
                        value={app.id}
                        checked={formData.upiApp === app.id}
                        onChange={(e) => setFormData(prev => ({ ...prev, upiApp: e.target.value }))}
                        className="sr-only"
                      />
                      <span className="text-2xl">{app.icon}</span>
                      <span className="font-medium">{app.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? (
                  <>
                    <div className="spinner"></div>
                    Generating Payment Link...
                  </>
                ) : (
                  <>
                    <FiCreditCard className="w-4 h-4" />
                    Generate Payment Link
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Payment Confirmation */}
      {step === 'confirm' && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Confirm Payment</h3>
          </div>
          <div className="card-body space-y-4">
            {/* Payment Summary */}
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold">{formatCurrency(parseFloat(formData.amount))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">To:</span>
                <span className="font-semibold">{formData.payeeName || 'Unknown'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">UPI ID:</span>
                <span className="font-mono text-sm">{formData.upiId}</span>
              </div>
              {formData.description && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Description:</span>
                  <span>{formData.description}</span>
                </div>
              )}
            </div>

            {/* Security Notice */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <FiAlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-yellow-800">Security Notice</p>
                  <ul className="text-yellow-700 mt-1 space-y-1">
                    <li>• You will be redirected to your UPI app</li>
                    <li>• Verify payment details in your UPI app</li>
                    <li>• Complete payment using your UPI PIN</li>
                    <li>• Return here to confirm payment status</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={handlePaymentRedirect}
                className="btn btn-primary flex-1"
              >
                <FiExternalLink className="w-4 h-4" />
                Open UPI App
              </button>
              <button
                onClick={() => setStep('form')}
                className="btn btn-secondary"
              >
                <FiArrowLeft className="w-4 h-4" />
                Back
              </button>
            </div>

            {/* Payment Status Confirmation */}
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600 mb-3">
                After completing payment in your UPI app, please confirm the status:
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={handlePaymentSuccess}
                  disabled={loading}
                  className="btn btn-success flex-1"
                >
                  {loading ? (
                    <>
                      <div className="spinner"></div>
                      Recording...
                    </>
                  ) : (
                    <>
                      <FiCheck className="w-4 h-4" />
                      Payment Successful
                    </>
                  )}
                </button>
                <button
                  onClick={handlePaymentFailure}
                  className="btn btn-danger flex-1"
                >
                  <FiX className="w-4 h-4" />
                  Payment Failed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success */}
      {step === 'success' && (
        <div className="card">
          <div className="card-body text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <FiCheck className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Payment Recorded Successfully!
              </h3>
              <p className="text-gray-600">
                {formatCurrency(parseFloat(formData.amount))} has been deducted from {category.name}
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={resetForm}
                className="btn btn-primary flex-1"
              >
                <FiRefreshCw className="w-4 h-4" />
                Make Another Payment
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="btn btn-secondary flex-1"
              >
                <FiArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payment;