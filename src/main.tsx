// src/main.tsx (update if not already like this)
import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';  // Change from BrowserRouter
import App from './App.tsx';  // Or wherever your routes are defined
import './index.css';  // Your Tailwind CSS

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);