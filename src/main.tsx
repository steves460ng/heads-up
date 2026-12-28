/** 게임의 시작점. 화면을 띄우고 설치와 새 버전을 살핀다. */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { THEMES } from './themes/index.ts'
import { App } from './ui/App.tsx'
import { CrashGuard } from './ui/system.tsx'
import { watchInstall } from './ui/install.ts'
import { startUpdates } from './ui/updates.ts'
import './ui/style.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrashGuard theme={THEMES[0]}>
      <App themes={THEMES} />
    </CrashGuard>
  </StrictMode>,
)

watchInstall()
if (import.meta.env.PROD) startUpdates()
