import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { seedDemo } from './lib/engine.js'

// Seed synchronously BEFORE the first render, so every view reads demo data
// on its very first paint (seeding inside an effect leaves the first render empty).
seedDemo()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
