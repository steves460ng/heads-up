/** 화면이 바뀐 자리에 잘못 떨어진 누름을 가려낸다. */

/** 이 시간(ms) 안에 같은 자리를 다시 누르면 앞의 누름에 이어진 것으로 본다. */
const CHAIN_TIME = 500
/** 같은 자리로 볼 거리(px) */
const CHAIN_DISTANCE = 30

export interface Tap {
  x: number
  y: number
  /** 누른 시각(ms) */
  at: number
  /** 누른 버튼. 버튼이 아니면 그 자리의 요소 */
  target: unknown
}

/** 앞의 누름에 곧바로 이어 같은 자리를 눌렀는지 */
const isChained = (tap: Tap, last: Tap) =>
  tap.at - last.at < CHAIN_TIME && Math.hypot(tap.x - last.x, tap.y - last.y) < CHAIN_DISTANCE

/**
 * 버튼을 두 번 톡톡 눌렀는데 그사이 화면이 바뀌면, 두 번째가 새 화면의 버튼에 떨어진다.
 * 그런 누름이면 true. 같은 버튼을 거듭 누르는 것은 막지 않는다.
 */
export function createStrayTapFilter(): (tap: Tap) => boolean {
  let last: Tap | null = null
  return (tap) => {
    const isStray = last !== null && isChained(tap, last) && last.target !== tap.target
    // 막은 누름은 기억하지 않는다. 그래야 계속 두드려도 처음 누른 때부터 CHAIN_TIME이 지나면 눌린다.
    if (!isStray) last = tap
    return isStray
  }
}
