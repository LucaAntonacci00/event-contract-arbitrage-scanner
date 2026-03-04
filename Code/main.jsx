import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ArbScanner from './arb-scanner'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ArbScanner />
  </StrictMode>
)