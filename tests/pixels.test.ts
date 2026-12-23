import { describe, expect, it } from 'vitest'
import { DESIGN, fitPixels } from '../src/ui/pixels.ts'

describe('화면 배율', () => {
  // [CSS 폭, CSS 높이, 배율, 디자인 1px이 차지할 실제 픽셀]
  it.each([
    [360, 680, 3, 3],
    [384, 730, 2.8125, 3],
    // 실제 폭 1080px인데 폭의 소수점이 잘려 들어오는 휴대폰
    [411, 780, 2.625, 3],
    [338, 640, 3.1875, 3],
    [360, 740, 1, 1],
    [1280, 800, 1, 1],
    [1920, 1300, 1, 2],
  ])('%ix%i, 배율 %f → %i배', (width, height, ratio, dots) => {
    const { size, left } = fitPixels(width, height, ratio)
    expect(size * ratio).toBeCloseTo(dots)
    expect(left).toBeGreaterThanOrEqual(0)
    // 넘치더라도 폭의 반올림 오차인 1px 안이다.
    expect(left + DESIGN.width * size).toBeLessThanOrEqual(width + 1)
  })
})
