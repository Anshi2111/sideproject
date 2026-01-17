import React, { useState } from 'react';

const TestPage = () => {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState('');

  const handleClick = () => {
    setCount(count + 1);
    setMessage(`Button clicked ${count + 1} times!`);
    console.log('Button clicked!', count + 1);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted!');
    alert('Form submitted successfully!');
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>React Test Page</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={handleClick}
          style={{
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Click me! ({count})
        </button>
        {message && <p style={{ color: 'green' }}>{message}</p>}
      </div>

      <div style={{ marginBottom: '20px' }}>
        <form onSubmit={handleFormSubmit}>
          <input 
            type="text" 
            placeholder="Enter something..."
            style={{
              padding: '10px',
              marginRight: '10px',
              border: '1px solid #ccc',
              borderRadius: '5px'
            }}
          />
          <button 
            type="submit"
            style={{
              padding: '10px 20px',
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Submit
          </button>
        </form>
      </div>

      <div>
        <h3>Instructions:</h3>
        <ol>
          <li>Click the button above - it should increment the counter</li>
          <li>Submit the form - it should show an alert</li>
          <li>Check the browser console for debug messages</li>
          <li>If these work, React is functioning properly</li>
        </ol>
      </div>
    </div>
  );
};

export default TestPage;