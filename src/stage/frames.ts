/** 3D를 초당 몇 번 그릴지 맞춘다. rate가 null이면 화면이 부르는 대로 모두 그린다. */

/** 화면의 부름이 조금 일찍 와도 그리게 하는 여유(ms) */
const EARLY = 2

/** 지금 그릴 차례인지 알려 주는 함수를 만든다. 화면 주사율이 나누어떨어지지 않아도 평균이 맞는다. */
export function createPacer() {
  let next = 0
  return (now: number, rate: number | null): boolean => {
    if (rate === null) return true
    const gap = 1000 / rate
    // 프레임을 바꾼 뒤 옛 간격을 기다리지 않게 한다.
    if (next - now > gap) next = now
    if (now < next - EARLY) return false
    next = next + gap < now ? now + gap : next + gap
    return true
  }
}

/** 이보다 오래(ms) 걸리면 버거운 프레임이다. 30프레임을 고르면 원래 33ms쯤 걸린다. */
export const tooSlow = (rate: number | null) => 1800 / Math.min(rate ?? 60, 60)
