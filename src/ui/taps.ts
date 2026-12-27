/** 이 시간(ms) 안에 같은 자리를 다시 누르면 앞의 누름에 이어진 것으로 본다. */
const GAP = 500
/** 같은 자리로 볼 거리(px) */
const NEAR = 30

export interface Tap {
  x: number
  y: number
  /** 누른 시각(ms) */
  at: number
  /** 누른 버튼. 버튼이 아니면 그 자리의 요소 */
  on: unknown
}

/**
 * 버튼을 두 번 톡톡 눌렀는데 그사이 화면이 바뀌면, 두 번째가 새 화면의 버튼에 떨어진다.
 * 그런 누름이면 true. 같은 버튼을 거듭 누르는 것은 막지 않는다.
 */
export function strayTaps(): (tap: Tap) => boolean {
  let last: Tap | null = null
  return (tap) => {
    const chained = last !== null && tap.at - last.at < GAP && Math.hypot(tap.x - last.x, tap.y - last.y) < NEAR
    const stray = chained && last!.on !== tap.on
    // 막은 누름은 기억하지 않는다. 그래야 계속 두드려도 처음 누른 때부터 GAP이 지나면 눌린다.
    if (!stray) last = tap
    return stray
  }
}
