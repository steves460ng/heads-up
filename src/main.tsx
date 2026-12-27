import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { THEMES } from './themes/index.ts'
import { App } from './ui/App.tsx'
import './ui/style.css'
import './ui/painted.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App themes={THEMES} />
  </StrictMode>,
)
