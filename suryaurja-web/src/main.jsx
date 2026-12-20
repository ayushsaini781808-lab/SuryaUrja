import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource-variable/instrument-sans/wdth.css'
import '@fontsource/tiro-devanagari-hindi/devanagari-400.css'
import '@fontsource/tiro-devanagari-hindi/latin-400.css'
import './index.css'
import App from './App.jsx'
import { applyTheme, initialTheme } from './lib/theme'

applyTheme(initialTheme())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
