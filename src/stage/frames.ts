/** 3D를 그리는 횟수를 맞추고, 기기가 버거워하는지 살핀다. 횟수가 null이면 화면이 부르는 대로 모두 그린다. */

/** 화면의 부름이 조금 일찍 와도 그리게 하는 여유(ms) */
const EARLY = 2
/** 횟수를 정하지 않았을 때 기준으로 삼는 초당 프레임 */
const FULL_RATE = 60
/** 탭을 옮겼다 온 것처럼 이보다 오래(ms) 비면 세지 않는다 */
const PAUSE_TIME = 500
/** 처음 몇 프레임은 그림을 올리느라 느리므로 세지 않는다 */
const WARM_UP_FRAMES = 60
/** 이만큼 모이면 판단하고 다시 센다 */
const CHECK_FRAMES = 150
/** 그중 버거운 프레임이 이보다 많으면 버거운 기기다 */
const MAX_SLOW_FRAMES = 45

/** 지금 그릴 차례인지 알려 주는 함수를 만든다. 화면 주사율이 나누어떨어지지 않아도 평균이 맞는다. */
export function createPacer() {
  let next = 0
  return (now: number, rate: number | null): boolean => {
    if (rate === null) return true
    const gap = 1000 / rate
    // 프레임을 바꾼 뒤 옛 간격을 기다리지 않게 한다.
    if (next - now > gap) next = now
    if (now < next - EARLY) return false

    const isLate = next + gap < now
    next = isLate ? now + gap : next + gap
    return true
  }
}

/** 이보다 오래(ms) 걸리면 버거운 프레임이다. 30프레임을 고르면 원래 33ms쯤 걸린다. */
export function getSlowFrameTime(rate: number | null): number {
  return 1800 / Math.min(rate ?? FULL_RATE, FULL_RATE)
}

/** 프레임에 걸린 시간을 모아 기기가 버거워하는지 판단한다 */
export class SlowFrameWatcher {
  private frameCount = 0
  private slowCount = 0

  reset() {
    this.frameCount = 0
    this.slowCount = 0
  }

  /** 프레임 하나를 센다. 한 번 판단할 만큼 모였고 버거웠으면 true */
  checkFrame(milliseconds: number, rate: number | null): boolean {
    if (milliseconds >= PAUSE_TIME) return false
    this.frameCount++
    if (this.frameCount <= WARM_UP_FRAMES) return false
    if (milliseconds > getSlowFrameTime(rate)) this.slowCount++
    if (this.frameCount <= CHECK_FRAMES) return false

    const isTooSlow = this.slowCount > MAX_SLOW_FRAMES
    this.reset()
    return isTooSlow
  }
}
