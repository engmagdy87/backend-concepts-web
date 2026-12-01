import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Poppins, self-hosted (no request to Google). Latin subset, the 4 weights we use.
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import './index.css'
import App from '@/App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
