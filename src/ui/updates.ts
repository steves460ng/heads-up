/**
 * 설치한 게임의 새 버전. 서비스 워커(pwa/sw.js)가 뒤에서 받아 두고, 게임을 모두 닫았다 열면 저절로 바뀐다.
 * 하던 중에는 새로고침하지 않는다. 첫 화면의 버튼을 눌렀을 때만 바로 바꾼다.
 */
import { useSyncExternalStore } from 'react'

const RECHECK = 60 * 60 * 1000

let registration: ServiceWorkerRegistration | null = null
let ready = false
/** 버튼을 눌러 바꾸는 중 */
let applying = false
const listeners = new Set<() => void>()

function announce() {
  ready = true
  listeners.forEach((tell) => tell())
}

/** 새로 받은 것이 자리를 기다리면 알린다. 처음 설치하는 것은 새 버전이 아니다. */
function follow(worker: ServiceWorker | null) {
  worker?.addEventListener('statechange', () => {
    if (worker.state === 'installed' && registration?.active) announce()
  })
}

export function startUpdates(): void {
  if (!('serviceWorker' in navigator)) return
  const { serviceWorker } = navigator
  let controlled = serviceWorker.controller !== null
  serviceWorker.addEventListener('controllerchange', () => {
    if (applying) return location.reload()
    // 다른 탭에서 새 버전으로 바꿨다. 이 탭은 첫 화면에서 알린다.
    if (controlled) announce()
    controlled = true
  })
  const start = async () => {
    registration = await serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    if (registration.waiting && registration.active) announce()
    follow(registration.installing)
    registration.addEventListener('updatefound', () => follow(registration!.installing))
    // 앱은 며칠씩 켜져 있을 수 있어, 다시 볼 때 새 버전을 찾는다.
    let checked = Date.now()
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || Date.now() - checked < RECHECK) return
      checked = Date.now()
      registration!.update().catch(() => {})
    })
  }
  const go = () => void start().catch((e: unknown) => console.warn('오프라인 준비를 하지 못했다', e))
  // 첫 화면에 필요한 것부터 받게 한다.
  if (document.readyState === 'complete') go()
  else window.addEventListener('load', go, { once: true })
}

/** 받아 둔 새 버전으로 바꾼다. 없으면 한 번 찾아보고 다시 연다. */
export async function applyUpdate(): Promise<void> {
  applying = true
  try {
    if (!registration?.waiting) await registration?.update()
    const { installing } = registration ?? {}
    if (installing) {
      await new Promise<void>((done) => {
        const check = () => installing.state !== 'installing' && done()
        installing.addEventListener('statechange', check)
        check()
      })
    }
  } catch {
    // 연결이 끊겼으면 가진 것으로 다시 연다.
  }
  const waiting = registration?.waiting
  if (!waiting) return location.reload()
  waiting.postMessage('activate') // 바뀌면 controllerchange에서 다시 연다
}

export const useUpdateReady = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell)
      return () => void listeners.delete(tell)
    },
    () => ready,
    () => false,
  )
