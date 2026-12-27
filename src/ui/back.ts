/**
 * 뒤로 가기로 화면을 닫는다. 화면의 깊이만큼 방문 기록을 쌓아 두고, 기록이 줄면 그 깊이까지 닫는다.
 * 첫 화면은 0이라 거기서 뒤로 가면 평소처럼 게임을 나간다.
 */
import { useEffect, useRef } from 'react'

const depthNow = () => Number((history.state as { depth?: number } | null)?.depth ?? 0)
/** 브라우저가 기록을 옮겼다는 알림을 기다리는 시간(ms) */
const PATIENCE = 500

export function useBack(depth: number, closeTo: (depth: number) => void): void {
  const latest = useRef({ depth, closeTo })
  latest.current = { depth, closeTo }
  const sync = useRef(() => {})
  useEffect(() => {
    history.scrollRestoration = 'manual'
    /** 화면의 버튼으로 닫아 기록을 되돌리는 중 */
    let moving = 0
    const match = () => {
      if (moving) return
      const want = latest.current.depth
      let at = depthNow()
      while (at < want) history.pushState({ depth: ++at }, '')
      if (at > want) {
        moving = window.setTimeout(() => (moving = 0), PATIENCE)
        history.go(want - at)
      }
    }
    const onPop = () => {
      if (moving) {
        clearTimeout(moving)
        moving = 0
      } else if (depthNow() < latest.current.depth) return latest.current.closeTo(depthNow())
      match()
    }
    sync.current = match
    match()
    window.addEventListener('popstate', onPop)
    return () => {
      clearTimeout(moving)
      window.removeEventListener('popstate', onPop)
    }
  }, [])
  useEffect(() => sync.current(), [depth])
}
