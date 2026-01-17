import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Global error handlers to catch third-party script errors
window.addEventListener('error', (event) => {
  // Check if error is from third-party scripts
  if (event.filename && (
    event.filename.includes('giveFreely') || 
    event.filename.includes('extension') ||
    !event.filename.includes(window.location.origin)
  )) {
    console.warn('🔇 Suppressed third-party script error:', event.error?.message || event.message);
    event.preventDefault();
    return false;
  }
});

window.addEventListener('unhandledrejection', (event) => {
  // Check if promise rejection is from third-party scripts
  const errorMessage = event.reason?.message || event.reason?.toString() || '';
  if (errorMessage.includes('payload') || errorMessage.includes('giveFreely')) {
    console.warn('🔇 Suppressed third-party promise rejection:', errorMessage);
    event.preventDefault();
    return false;
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);