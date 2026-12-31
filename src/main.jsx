import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import "bootstrap/dist/css/bootstrap.min.css";
import App from './App.jsx'
import { ClerkProvider } from '@clerk/react'
const vite_clerk_publishable_key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider publishableKey={vite_clerk_publishable_key}>
      <App />
    </ClerkProvider>
  </StrictMode>,
)
