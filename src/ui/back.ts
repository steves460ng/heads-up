/**
 * 뒤로 가기로 화면을 닫는다. 화면의 깊이만큼 방문 기록을 쌓아 두고, 기록이 줄면 그 깊이까지 닫는다.
 * 첫 화면은 0이라 거기서 뒤로 가면 평소처럼 게임을 나간다.
 */
import { useEffect, useRef } from 'react'

/** 브라우저가 기록을 옮겼다는 알림을 기다리는 시간(ms) */
const MOVE_TIMEOUT = 500

/** 지금 방문 기록에 쌓인 깊이 */
const getHistoryDepth = () => Number((history.state as { depth?: number } | null)?.depth ?? 0)

/** 방문 기록의 깊이를 화면의 깊이에 맞춘다 */
class HistorySync {
  private readonly getScreenDepth: () => number
  private readonly closeTo: (depth: number) => void
  /** 화면의 버튼으로 닫아 기록을 되돌리는 중이면 그 타이머 */
  private moveTimer = 0

  constructor(getScreenDepth: () => number, closeTo: (depth: number) => void) {
    this.getScreenDepth = getScreenDepth
    this.closeTo = closeTo
  }

  start() {
    history.scrollRestoration = 'manual'
    this.match()
    window.addEventListener('popstate', this.handlePop)
  }

  stop() {
    clearTimeout(this.moveTimer)
    window.removeEventListener('popstate', this.handlePop)
  }

  /** 기록이 모자라면 쌓고 남으면 되돌린다 */
  match() {
    if (this.moveTimer) return
    const wanted = this.getScreenDepth()
    for (let depth = getHistoryDepth() + 1; depth <= wanted; depth++) history.pushState({ depth }, '')
    const extra = getHistoryDepth() - wanted
    if (extra <= 0) return
    this.moveTimer = window.setTimeout(() => (this.moveTimer = 0), MOVE_TIMEOUT)
    history.go(-extra)
  }

  private readonly handlePop = () => {
    if (this.moveTimer) {
      clearTimeout(this.moveTimer)
      this.moveTimer = 0
      this.match()
      return
    }
    // 사용자가 뒤로 갔다. 화면이 닫히면 깊이가 바뀌어 match가 다시 불린다.
    if (getHistoryDepth() < this.getScreenDepth()) this.closeTo(getHistoryDepth())
    else this.match()
  }
}

/** depth는 지금 화면의 깊이. closeTo는 그 깊이까지 화면을 닫는다 */
export function useBack(depth: number, closeTo: (depth: number) => void): void {
  const latest = useRef({ depth, closeTo })
  latest.current = { depth, closeTo }
  const sync = useRef<HistorySync | null>(null)
  useEffect(() => {
    const historySync = new HistorySync(
      () => latest.current.depth,
      (target) => latest.current.closeTo(target),
    )
    sync.current = historySync
    historySync.start()
    return () => historySync.stop()
  }, [])
  useEffect(() => sync.current?.match(), [depth])
}
