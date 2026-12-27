import { describe, expect, it } from 'vitest'
import { createPacer, tooSlow } from '../src/stage/frames.ts'

/** 주사율이 hz인 화면에서 10초 동안 그린 횟수의 초당 평균 */
function drawn(hz: number, rate: number | null) {
  const due = createPacer()
  let count = 0
  // 화면의 부름은 1ms 안쪽으로 흔들린다.
  for (let i = 0; i < hz * 10; i++) if (due(1000 + (i * 1000) / hz + Math.sin(i * 7) * 0.8, rate)) count++
  return count / 10
}

describe('3D 프레임', () => {
  it('화면 주사율이 달라도 고른 만큼만 그린다', () => {
    for (const hz of [60, 90, 120, 144]) {
      expect(drawn(hz, null)).toBe(hz)
      for (const rate of [30, 60]) expect(Math.abs(drawn(hz, rate) - rate), `${hz} ${rate}`).toBeLessThan(1)
    }
  })
  it('오래 쉬었다 돌아와도 밀린 만큼 몰아 그리지 않는다', () => {
    const due = createPacer()
    due(0, 30)
    expect(due(60_000, 30)).toBe(true)
    expect(due(60_008, 30)).toBe(false)
  })
  it('프레임을 높이면 옛 간격을 기다리지 않는다', () => {
    const due = createPacer()
    due(100, 30)
    expect(due(110, 60)).toBe(true)
  })
  it('30프레임을 고른 기기를 느린 기기로 보지 않는다', () => {
    expect(tooSlow(30)).toBeGreaterThan(34)
    expect(tooSlow(60)).toBeCloseTo(30)
    expect(tooSlow(null)).toBeCloseTo(30)
  })
})
