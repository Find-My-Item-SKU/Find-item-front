import React from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from './app/AppContext.jsx';
import App from './app/App.jsx';
import './styles.css';
import './dashboard-theme.css';
createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>,
);
