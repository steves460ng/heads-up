/** 저장된 진행을 읽고 쓰고, 다른 탭이 진행한 것을 이어받는다. */
import { useEffect, useRef, useState } from 'react'
import { isNewer, loadSave, parseSave, readRawSave, writeSave, type SaveData } from '../core/save.ts'
import { getStorage } from './device.ts'

/** closed는 저장하지 못했다는 알림을 닫은 것이고, 다시 저장되면 null */
type SaveFailure = 'open' | 'closed' | null

/** onInterrupt는 다른 탭 때문에 하던 연출을 멈춰야 할 때 불린다 */
export function useSavedGame(onInterrupt: () => void) {
  const [data, setData] = useState(() => loadSave(getStorage))
  /** 더 새 버전의 저장을 만나 멈춘 상태 */
  const [isBlockedByNewer, setIsBlockedByNewer] = useState(() => isNewer(readRawSave(getStorage)))
  const [saveFailure, setSaveFailure] = useState<SaveFailure>(null)
  // 같은 순간에 두 번 눌러도 항상 최신 상태에서 계산한다.
  const latest = useRef(data)
  /** 이 탭이 마지막으로 읽거나 쓴 저장. 지금 저장과 다르면 다른 탭이 진행한 것이다. */
  const [seen] = useState(() => ({ raw: readRawSave(getStorage) }))

  /** 저장하고 화면을 바꾼다. 더 새 버전의 저장이 있어 멈췄으면 false */
  const store = (next: SaveData): boolean => {
    latest.current = next
    const outcome = writeSave(getStorage, next)
    if (outcome === 'newer') {
      onInterrupt()
      setIsBlockedByNewer(true)
    }
    setSaveFailure((previous) => (outcome === 'failed' ? (previous ?? 'open') : null))
    seen.raw = readRawSave(getStorage)
    setData(next)
    return outcome !== 'newer'
  }

  /** 다른 탭에서 진행했으면 그 저장을 이어받는다. 옛 상태로 덮어써 진행을 되돌리지 않게 한다. */
  const catchUp = (): boolean => {
    const raw = readRawSave(getStorage)
    if (raw === null || raw === seen.raw) return false
    seen.raw = raw
    // 버전이 섞인 탭이다. 빈 저장으로 읽어 덮어쓰지 않는다.
    setIsBlockedByNewer(isNewer(raw))
    latest.current = parseSave(raw)
    onInterrupt()
    setData(latest.current)
    return true
  }
  useOtherTabs(catchUp)

  return {
    data,
    latest,
    store,
    catchUp,
    isBlockedByNewer,
    unblock: () => setIsBlockedByNewer(false),
    hasSaveFailure: saveFailure === 'open',
    closeSaveFailure: () => setSaveFailure('closed'),
  }
}

/** 다른 탭이 저장했을 수 있는 순간마다 살핀다 */
function useOtherTabs(catchUp: () => boolean) {
  const latestCatchUp = useRef(catchUp)
  latestCatchUp.current = catchUp
  useEffect(() => {
    // 뒤에 있던 탭은 알림을 놓칠 수 있어 다시 보일 때도 살핀다.
    const check = () => void latestCatchUp.current()
    window.addEventListener('storage', check)
    window.addEventListener('pageshow', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.removeEventListener('storage', check)
      window.removeEventListener('pageshow', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
}
