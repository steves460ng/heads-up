import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { beasts } from './themes/beasts/index.ts'
import { App } from './ui/App.tsx'
import './ui/style.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App theme={beasts} />
  </StrictMode>,
)
