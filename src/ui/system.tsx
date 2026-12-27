/** 게임 밖의 일을 알리는 화면: 저장 실패, 더 새 버전의 저장, 오류 */
import { Component, useState, type CSSProperties, type ReactNode } from 'react'
import { loadSave, rawSave } from '../core/save.ts'
import type { Theme } from '../themes/types.ts'
import { exportSave } from './files.ts'
import { browserLang, storage } from './device.ts'
import { Button } from './parts.tsx'
import { LookProvider, useLook } from './theme.tsx'

/** 전투의 자리를 밀지 않게 화면 위에 겹쳐 띄운다. */
export function SaveFailed({ onClose }: { onClose: () => void }) {
  const { theme, text } = useLook()
  return (
    <div className="notice" role="alert">
      <p>{text.system.saveFailed}</p>
      <Button surface={theme.colors.panel} onClick={onClose}>
        {text.system.close}
      </Button>
    </div>
  )
}

/** 첫 화면에만 띄운다. 누르지 않아도 다음에 열 때 바뀐다. */
export function UpdateReady({ onUpdate }: { onUpdate: () => void }) {
  const { theme, text } = useLook()
  return (
    <div className="notice" role="status">
      <p>{text.system.updateReady}</p>
      <Button surface={theme.colors.primary} onClick={onUpdate}>
        {text.system.update}
      </Button>
    </div>
  )
}

/** 첫 화면에만 띄운다. onInstall이 없으면 설치하는 방법만 알려 준다. */
export function InstallOffer({ onInstall, onClose }: { onInstall: (() => void) | null; onClose: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  return (
    <div className="notice" role="dialog" aria-label={text.settings.install}>
      <p>{onInstall ? text.system.installAsk : text.system.installHow}</p>
      {onInstall && (
        <Button surface={colors.primary} onClick={onInstall}>
          {text.system.install}
        </Button>
      )}
      <Button surface={colors.panel} onClick={onClose}>
        {text.system.close}
      </Button>
    </div>
  )
}

export function NewerSave({ onUpdate, onExport, onStartOver }: { onUpdate: () => void; onExport: () => void; onStartOver: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const t = text.system
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  return (
    <main className="screen pick">
      <h2>{t.newerTitle}</h2>
      <p>{t.newerBody}</p>
      <div className="menu">
        <Button
          surface={colors.primary}
          disabled={busy}
          onClick={() => {
            setBusy(true)
            onUpdate()
          }}
        >
          {busy ? t.updating : t.update}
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
            {t.startOver}
          </Button>
        )}
      </div>
    </main>
  )
}

export function Crash({ onReopen, onExport }: { onReopen: () => void; onExport: () => void }) {
  const { theme, text } = useLook()
  const t = text.system
  return (
    <main className="screen pick">
      <h2>{t.crashTitle}</h2>
      <p>{t.crashBody}</p>
      <div className="menu">
        <Button surface={theme.colors.primary} onClick={onReopen}>
          {t.reopen}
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
