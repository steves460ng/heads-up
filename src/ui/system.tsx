/** 게임 밖의 일을 알리는 화면: 저장 실패, 더 새 버전의 저장, 오류 */
import { Component, useState, type CSSProperties, type ReactNode } from 'react'
import { loadSave, readRawSave } from '../core/save.ts'
import type { Theme } from '../themes/types.ts'
import { exportSave } from './files.ts'
import { getBrowserLang, getStorage } from './device.ts'
import { Button } from './parts.tsx'
import { ConfirmReset } from './SettingsScreen.tsx'
import { LookProvider, useLook } from './theme.tsx'

/** 첫 화면의 자리를 밀지 않게 위쪽에 겹쳐 띄운다. */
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

/** 저장하지 못했다는 알림 */
export function SaveFailed({ onClose }: { onClose: () => void }) {
  const { theme, text } = useLook()
  return (
    <Notice onClose={onClose}>
      <b style={{ color: theme.colors.danger }}>{text.system.saveFailed}</b>
    </Notice>
  )
}

/** 새 버전이 있다는 알림. 누르지 않아도 다음에 열 때 바뀐다. */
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

/** iPhone의 공유 버튼 그림 */
const ShareIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 15V3M8 6.5 12 2.5l4 4M8 10H5v11.5h14V10h-3" />
  </svg>
)

/** 설치를 권하는 알림. onInstall이 없으면 iPhone의 공유 버튼 그림과 메뉴 이름으로 방법을 알려 준다. */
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
          <ShareIcon />
          {' → '}
          {text.system.addToHome}
        </b>
      )}
    </Notice>
  )
}

/** 더 새 버전의 저장을 만났을 때. 새 버전을 받거나, 저장을 내보내거나, 새로 시작한다 */
export function NewerSave(props: { onUpdate: () => void; onExport: () => void; onStartOver: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const [isUpdating, setIsUpdating] = useState(false)
  const update = () => {
    setIsUpdating(true)
    props.onUpdate()
  }
  return (
    <main className="screen pick">
      <h2>{text.title}</h2>
      <div className="menu">
        <Button surface={colors.primary} disabled={isUpdating} onClick={update}>
          {text.system.update}
        </Button>
        <Button surface={colors.panel} onClick={props.onExport}>
          {text.settings.exportSave}
        </Button>
        <ConfirmReset onReset={props.onStartOver} />
      </div>
    </main>
  )
}

/** 오류가 났을 때 나오는 화면. 다시 열거나 저장을 내보낸다 */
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
export class CrashGuard extends Component<{ theme: Theme; children: ReactNode }, { hasFailed: boolean }> {
  override state = { hasFailed: false }
  static getDerivedStateFromError = () => ({ hasFailed: true })
  override render() {
    if (!this.state.hasFailed) return this.props.children
    const { theme } = this.props
    return (
      <LookProvider theme={theme} lang={loadSave(getStorage).settings.lang ?? getBrowserLang()}>
        <div className="app" style={{ color: theme.colors.text, '--muted': theme.colors.muted } as CSSProperties}>
          <Crash onReopen={() => location.reload()} onExport={() => exportSave(readRawSave(getStorage) ?? '')} />
        </div>
      </LookProvider>
    )
  }
}
