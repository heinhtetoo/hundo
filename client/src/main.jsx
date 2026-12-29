import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { App } from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="bottom-right"
      containerStyle={{ bottom: 'var(--toast-bottom)' }}
      toastOptions={{
        style: {
          background: 'rgb(var(--raised))',
          color: 'rgb(var(--text))',
          border: '1px solid rgb(var(--control))',
          borderRadius: '12px',
          fontFamily: "'Figtree', system-ui, sans-serif",
          fontSize: '15px',
        },
        success: {
          iconTheme: {
            primary: 'rgb(var(--completed))',
            secondary: 'rgb(var(--card))',
          },
        },
        error: {
          iconTheme: {
            primary: 'rgb(var(--dropped))',
            secondary: 'rgb(var(--text))',
          },
        },
      }}
    />
  </React.StrictMode>,
);
