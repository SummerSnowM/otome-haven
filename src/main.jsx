import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import "bootstrap/dist/css/bootstrap.min.css";
import App from './App.jsx'
import { ClerkProvider } from '@clerk/react'
import { VITE_CLERK_PUBLISHABLE_KEY } from './config/config.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider publishableKey={VITE_CLERK_PUBLISHABLE_KEY}>
      <App />
    </ClerkProvider>
  </StrictMode>,
)
