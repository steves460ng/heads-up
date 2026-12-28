/**
 * 설치하지 않은 기기에 설치를 권한다. Chrome 계열은 설치할 수 있을 때 알려 주므로 버튼으로 설치 창을 연다.
 * iPhone과 iPad는 웹에서 설치 창을 열 수 없어 방법만 알려 준다. 그 밖의 브라우저에는 권하지 않는다.
 */
import { getStorage, isAppleHomeApp } from './device.ts'
import { createSignal, useSignal } from './signal.ts'

/** 권유를 닫은 표시. 다시 띄우지 않는다. 기기마다 다르므로 저장 데이터에 넣지 않는다 */
const CLOSED_KEY = 'heads-up-install-closed'

interface InstallPrompt extends Event {
  prompt: () => Promise<unknown>
}
/** closed는 설치할 수 있지만 권유를 닫은 상태 */
type InstallWay = 'button' | 'guide' | 'closed' | null

const installWay = createSignal<InstallWay>(null)
let installPrompt: InstallPrompt | null = null

/** 전에 권유를 닫았는지 */
function wasOfferClosed(): boolean {
  try {
    return getStorage().getItem(CLOSED_KEY) !== null
  } catch {
    return false
  }
}

/** iPhone이나 iPad인지. iPad는 자신을 Mac이라고 알리므로 손가락으로 누를 수 있는지도 본다. */
function isAppleMobile(): boolean {
  const { userAgent, maxTouchPoints } = navigator
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
}

/** 알림이 화면보다 먼저 올 수 있어 시작할 때 바로 부른다. */
export function watchInstall(): void {
  const isInstalled = matchMedia('(display-mode: standalone)').matches || isAppleHomeApp()
  if (isInstalled) return
  if (isAppleMobile() && !wasOfferClosed()) installWay.set('guide')

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    installPrompt = event as InstallPrompt
    installWay.set(wasOfferClosed() ? 'closed' : 'button')
  })
  window.addEventListener('appinstalled', () => {
    installPrompt = null
    installWay.set(null)
  })
}

/** 누른 순간에 불러야 설치 창이 열린다. 한 번 쓴 것은 다시 쓸 수 없고, 취소하면 브라우저가 나중에 다시 알려 준다. */
export function openInstallPrompt(): void {
  void installPrompt?.prompt().catch(() => {})
  installPrompt = null
  installWay.set(null)
}

/** 권유를 닫는다. 설정에서는 여전히 설치할 수 있다 */
export function closeInstallOffer(): void {
  try {
    getStorage().setItem(CLOSED_KEY, '1')
  } catch {
    // 이번에만 닫힌다.
  }
  installWay.set(installPrompt ? 'closed' : null)
}

/** 지금 설치를 권할 방법 */
export const useInstallWay = (): InstallWay => useSignal(installWay)
