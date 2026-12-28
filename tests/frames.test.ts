/** 화면 주사율과 상관없이 고른 만큼만 그리는지 */
import { describe, expect, it } from 'vitest'
import { createPacer, getSlowFrameTime } from '../src/stage/frames.ts'

/** 주사율이 hertz인 화면에서 10초 동안 그린 횟수의 초당 평균 */
function measureDrawRate(hertz: number, frameRate: number | null) {
  const isDue = createPacer()
  const seconds = 10
  let drawnCount = 0
  for (let frame = 0; frame < hertz * seconds; frame++) {
    // 화면의 부름은 1ms 안쪽으로 흔들린다.
    const jitter = Math.sin(frame * 7) * 0.8
    if (isDue(1000 + (frame * 1000) / hertz + jitter, frameRate)) drawnCount++
  }
  return drawnCount / seconds
}

describe('3D 프레임', () => {
  it('화면 주사율이 달라도 고른 만큼만 그린다', () => {
    for (const hertz of [60, 90, 120, 144]) {
      expect(measureDrawRate(hertz, null)).toBe(hertz)
      for (const rate of [30, 60])
        expect(Math.abs(measureDrawRate(hertz, rate) - rate), `${hertz} ${rate}`).toBeLessThan(1)
    }
  })
  it('오래 쉬었다 돌아와도 밀린 만큼 몰아 그리지 않는다', () => {
    const isDue = createPacer()
    isDue(0, 30)
    expect(isDue(60_000, 30)).toBe(true)
    expect(isDue(60_008, 30)).toBe(false)
  })
  it('프레임을 높이면 옛 간격을 기다리지 않는다', () => {
    const isDue = createPacer()
    isDue(100, 30)
    expect(isDue(110, 60)).toBe(true)
  })
  it('30프레임을 고른 기기를 느린 기기로 보지 않는다', () => {
    expect(getSlowFrameTime(30)).toBeGreaterThan(34)
    expect(getSlowFrameTime(60)).toBeCloseTo(30)
    expect(getSlowFrameTime(null)).toBeCloseTo(30)
  })
})
