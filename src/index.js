import React from 'react';
import ReactDOM from 'react-dom/client';

// ✅ Import Bootstrap styles
import 'bootstrap/dist/css/bootstrap.min.css';

// ✅ Import your own styles (optional)
import './index.css';

import App from './App';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Performance reporting (optional)
reportWebVitals();
