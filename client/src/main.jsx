import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './context/AuthContext.jsx'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#131B2E',
            border: '1px solid #BDC8CE',
            borderRadius: '12px',
            fontSize: '0.875rem',
            boxShadow: '0 12px 32px -4px rgba(19, 27, 46, 0.12)',
          },
          success: { iconTheme: { primary: '#006947', secondary: '#FFFFFF' } },
          error: { iconTheme: { primary: '#B91A24', secondary: '#FFFFFF' } },
        }}
      />
    </AuthProvider>
  </React.StrictMode>
)
