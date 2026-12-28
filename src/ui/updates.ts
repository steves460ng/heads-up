/**
 * 설치한 게임의 새 버전. 서비스 워커(pwa/sw.js)가 뒤에서 받아 두고, 게임을 모두 닫았다 열면 저절로 바뀐다.
 * 하던 중에는 새로고침하지 않는다. 첫 화면의 버튼을 눌렀을 때만 바로 바꾼다.
 */
import { createSignal, useSignal } from './signal.ts'

/** 새 버전을 다시 찾아보기까지의 간격(ms) */
const RECHECK_INTERVAL = 60 * 60 * 1000

const isUpdateReady = createSignal(false)
let registration: ServiceWorkerRegistration | null = null
/** 버튼을 눌러 바꾸는 중 */
let isApplying = false

/** 새로 받은 것이 자리를 기다리면 알린다. 처음 설치하는 것은 새 버전이 아니다. */
function watchWorker(worker: ServiceWorker | null) {
  worker?.addEventListener('statechange', () => {
    if (worker.state === 'installed' && registration?.active) isUpdateReady.set(true)
  })
}

/** 서비스 워커를 등록해 오프라인을 준비하고 새 버전을 살핀다 */
export function startUpdates(): void {
  if (!('serviceWorker' in navigator)) return
  watchTakeover(navigator.serviceWorker)

  const start = () => {
    registerWorker(navigator.serviceWorker).catch((error: unknown) =>
      console.warn('오프라인 준비를 하지 못했다', error),
    )
  }
  // 첫 화면에 필요한 것부터 받게 한다.
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}

/** 새 버전이 자리를 넘겨받는 순간을 살핀다 */
function watchTakeover(serviceWorker: ServiceWorkerContainer) {
  let hadController = serviceWorker.controller !== null
  serviceWorker.addEventListener('controllerchange', () => {
    if (isApplying) {
      location.reload()
      return
    }
    // 다른 탭에서 새 버전으로 바꿨다. 이 탭은 첫 화면에서 알린다.
    if (hadController) isUpdateReady.set(true)
    hadController = true
  })
}

/** 서비스 워커를 등록하고 새 버전이 오면 알리게 한다 */
async function registerWorker(serviceWorker: ServiceWorkerContainer) {
  const registered = await serviceWorker.register('./sw.js', { updateViaCache: 'none' })
  registration = registered
  if (registered.waiting && registered.active) isUpdateReady.set(true)
  watchWorker(registered.installing)
  registered.addEventListener('updatefound', () => watchWorker(registered.installing))
  recheckOnReturn(registered)
}

/** 앱은 며칠씩 켜져 있을 수 있어, 다시 볼 때 새 버전을 찾는다. */
function recheckOnReturn(registered: ServiceWorkerRegistration) {
  let checkedAt = Date.now()
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || Date.now() - checkedAt < RECHECK_INTERVAL) return
    checkedAt = Date.now()
    registered.update().catch(() => {})
  })
}

/** 설치 중인 것이 다 설치되기를 기다린다 */
function waitForInstall(worker: ServiceWorker): Promise<void> {
  return new Promise((resolve) => {
    const check = () => {
      if (worker.state !== 'installing') resolve()
    }
    worker.addEventListener('statechange', check)
    check()
  })
}

/** 받아 둔 새 버전으로 바꾼다. 없으면 한 번 찾아보고 다시 연다. */
export async function applyUpdate(): Promise<void> {
  isApplying = true
  try {
    if (!registration?.waiting) await registration?.update()
    if (registration?.installing) await waitForInstall(registration.installing)
  } catch {
    // 연결이 끊겼으면 가진 것으로 다시 연다.
  }

  const waiting = registration?.waiting
  if (!waiting) {
    location.reload()
    return
  }
  // 바뀌면 controllerchange에서 다시 연다.
  waiting.postMessage('activate')
}

/** 바꿀 새 버전이 있는지 */
export const useUpdateReady = (): boolean => useSignal(isUpdateReady)
