/**
 * 설치하지 않은 기기에 설치를 권한다. Chrome 계열은 설치할 수 있을 때 알려 주므로 버튼으로 설치 창을 연다.
 * iPhone과 iPad는 웹에서 설치 창을 열 수 없어 방법만 알려 준다. 그 밖의 브라우저에는 권하지 않는다.
 */
import { useSyncExternalStore } from 'react'
import { storage } from './device.ts'

/** 권유를 닫은 표시. 다시 띄우지 않는다. 기기마다 다르므로 저장 데이터에 넣지 않는다 */
const CLOSED_KEY = 'heads-up-install-closed'

interface InstallPrompt extends Event {
  prompt: () => Promise<unknown>
}
/** closed는 설치할 수 있지만 권유를 닫은 상태 */
type Way = 'button' | 'guide' | 'closed' | null

let prompt: InstallPrompt | null = null
let way: Way = null
const listeners = new Set<() => void>()

function change(next: Way) {
  way = next
  listeners.forEach((tell) => tell())
}
const wasClosed = () => {
  try {
    return storage().getItem(CLOSED_KEY) !== null
  } catch {
    return false
  }
}

/** 알림이 화면보다 먼저 올 수 있어 시작할 때 바로 부른다. */
export function watchInstall(): void {
  const { userAgent, maxTouchPoints } = navigator
  if (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone) return
  // iPad는 자신을 Mac이라고 알린다.
  const apple = /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
  if (apple && !wasClosed()) way = 'guide'
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    prompt = e as InstallPrompt
    change(wasClosed() ? 'closed' : 'button')
  })
  window.addEventListener('appinstalled', () => {
    prompt = null
    change(null)
  })
}

/** 누른 순간에 불러야 설치 창이 열린다. 한 번 쓴 것은 다시 쓸 수 없고, 취소하면 브라우저가 나중에 다시 알려 준다. */
export function install(): void {
  void prompt?.prompt().catch(() => {})
  prompt = null
  change(null)
}

export function closeInstall(): void {
  try {
    storage().setItem(CLOSED_KEY, '1')
  } catch {
    // 이번에만 닫힌다.
  }
  change(prompt ? 'closed' : null)
}

export const useInstall = (): Way =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell)
      return () => void listeners.delete(tell)
    },
    () => way,
    () => null,
  )
