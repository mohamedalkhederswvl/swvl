import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './styles/index.css'

const container = document.getElementById('root')
const root = createRoot(container)

root.render(
  <StrictMode>
    <App />
    <Toaster
      position="top-center"
      gutter={10}
      containerStyle={{
        fontFamily: '"Noto Kufi Arabic", "Cairo", sans-serif',
        direction: 'rtl',
      }}
      toastOptions={{
        style: {
          borderRadius: '10px',
          border: '1px solid rgba(0, 0, 0, 0.06)',
          padding: '14px 18px',
          color: '#1a1a1a',
          fontFamily: '"Noto Kufi Arabic", "Cairo", sans-serif',
          fontSize: '0.875rem',
          fontWeight: 500,
          background: '#ffffff',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          maxWidth: '420px',
          direction: 'rtl',
        },
        success: {
          iconTheme: { primary: '#1a5632', secondary: '#ffffff' },
        },
        error: {
          iconTheme: { primary: '#dc2626', secondary: '#ffffff' },
        },
      }}
    />
  </StrictMode>
)
