/** 게임 밖의 일을 알리는 화면: 저장 실패, 더 새 버전의 저장, 오류 */
import { Component, useState, type CSSProperties, type ReactNode } from 'react'
import { loadSave, rawSave } from '../core/save.ts'
import type { Theme } from '../themes/types.ts'
import { exportSave } from './files.ts'
import { browserLang, storage } from './device.ts'
import { Button } from './parts.tsx'
import { LookProvider, useLook } from './theme.tsx'

/** 전투의 자리를 밀지 않게 화면 위쪽에 겹쳐 띄운다. */
function Notice({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  const { theme, text } = useLook()
  return (
    <div className="notice" role="status">
      {children}
      {onClose && (
        <Button surface={theme.colors.panel} label={text.common.cancel} onClick={onClose}>
          ✕
        </Button>
      )}
    </div>
  )
}

export function SaveFailed({ onClose }: { onClose: () => void }) {
  const { theme, text } = useLook()
  return (
    <Notice onClose={onClose}>
      <b style={{ color: theme.colors.danger }}>{text.system.saveFailed}</b>
    </Notice>
  )
}

/** 첫 화면에만 띄운다. 누르지 않아도 다음에 열 때 바뀐다. */
export function UpdateReady({ onUpdate }: { onUpdate: () => void }) {
  const { theme, text } = useLook()
  return (
    <Notice>
      <b>{text.title}</b>
      <Button surface={theme.colors.primary} onClick={onUpdate}>
        {text.system.update}
      </Button>
    </Notice>
  )
}

/** 첫 화면에만 띄운다. onInstall이 없으면 iPhone의 공유 버튼 그림과 메뉴 이름으로 방법을 알려 준다. */
export function InstallOffer({ onInstall, onClose }: { onInstall: (() => void) | null; onClose: () => void }) {
  const { theme, text } = useLook()
  return (
    <Notice onClose={onClose}>
      {onInstall ? (
        <>
          <b>{text.title}</b>
          <Button surface={theme.colors.primary} onClick={onInstall}>
            {text.system.install}
          </Button>
        </>
      ) : (
        <b>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 15V3M8 6.5 12 2.5l4 4M8 10H5v11.5h14V10h-3" />
          </svg>
          {' → '}
          {text.system.addToHome}
        </b>
      )}
    </Notice>
  )
}

export function NewerSave({ onUpdate, onExport, onStartOver }: { onUpdate: () => void; onExport: () => void; onStartOver: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  return (
    <main className="screen pick">
      <h2>{text.title}</h2>
      <div className="menu">
        <Button
          surface={colors.primary}
          disabled={busy}
          onClick={() => {
            setBusy(true)
            onUpdate()
          }}
        >
          {text.system.update}
        </Button>
        <Button surface={colors.panel} onClick={onExport}>
          {text.settings.exportSave}
        </Button>
        {asking ? (
          <>
            <p role="alert">{text.settings.resetAsk}</p>
            <Button surface={colors.price} onClick={onStartOver}>
              {text.settings.resetYes}
            </Button>
            <Button surface={colors.panel} onClick={() => setAsking(false)}>
              {text.common.cancel}
            </Button>
          </>
        ) : (
          <Button surface={colors.panel} onClick={() => setAsking(true)}>
            {text.settings.reset}
          </Button>
        )}
      </div>
    </main>
  )
}

export function Crash({ onReopen, onExport }: { onReopen: () => void; onExport: () => void }) {
  const { theme, text } = useLook()
  return (
    <main className="screen pick">
      <h2>{text.title}</h2>
      <div className="menu">
        <Button surface={theme.colors.primary} onClick={onReopen}>
          {text.intro.resume}
        </Button>
        <Button surface={theme.colors.panel} onClick={onExport}>
          {text.settings.exportSave}
        </Button>
      </div>
    </main>
  )
}

/** 화면을 그리다 오류가 나면 빈 화면 대신 다시 여는 화면을 보여 준다. */
export class CrashGuard extends Component<{ theme: Theme; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  override render() {
    if (!this.state.failed) return this.props.children
    const { theme } = this.props
    return (
      <LookProvider theme={theme} lang={loadSave(storage).settings.lang ?? browserLang()}>
        <div className="app" style={{ color: theme.colors.text, '--muted': theme.colors.muted } as CSSProperties}>
          <Crash onReopen={() => location.reload()} onExport={() => exportSave(rawSave(storage) ?? '')} />
        </div>
      </LookProvider>
    )
  }
}
