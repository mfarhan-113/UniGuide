import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import './index.css';
import App from './App';

// Set default axios configuration
axios.defaults.baseURL = 'http://localhost:5000'; // Updated to match the actual running port
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Check for token in localStorage and set auth header
const token = localStorage.getItem('token');
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);