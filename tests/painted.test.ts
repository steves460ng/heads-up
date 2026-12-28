/** 테마마다의 그림이 모두 있고 서로 다른지 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SUITS } from '../src/core/cards.ts'
import { OPPONENTS, SKILLS } from '../src/core/config.ts'
import type { Actor } from '../src/stage/types.ts'
import { THEMES } from '../src/themes/index.ts'

/** 색상환에서의 각도(0~360) */
function computeHue(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as [
    number,
    number,
    number,
  ]
  const max = Math.max(red, green, blue)
  const range = max - Math.min(red, green, blue)
  // 색상환을 여섯으로 나눈 칸. 가장 센 색에서 얼마나 벗어났는지로 구한다.
  const findSector = () => {
    if (max === red) return (green - blue) / range
    if (max === green) return 2 + (blue - red) / range
    return 4 + (red - green) / range
  }
  return (findSector() * 60 + 360) % 360
}

/** 내 투지의 주황 */
const MY_HEAT_COLOR = '#ff8a2a'
const ACTORS = import.meta.glob<{ ACTORS: Record<string, Actor> }>('../src/themes/*/painted/actors.ts', { eager: true })

describe('그림', () => {
  it('초상과 문양은 테마를 통틀어 모두 다르다', () => {
    const urls = THEMES.flatMap(({ painted }) => [
      ...OPPONENTS.map(painted.portrait),
      ...SUITS.map((suit) => painted.suits[suit].art),
    ])
    const images = new Set(urls.map((url) => readFileSync(fileURLToPath(url), 'base64')))
    expect(images.size).toBe(THEMES.length * (OPPONENTS.length + SUITS.length))
  })
})

describe.each(THEMES)('$id 테마의 그림', ({ id, painted }) => {
  const actors = ACTORS[`../src/themes/${id}/painted/actors.ts`]!.ACTORS

  it('쓰는 그림이 모두 있다', () => {
    const urls = [
      painted.cardBack,
      ...SUITS.map((suit) => painted.suits[suit].art),
      ...OPPONENTS.flatMap((who) => [painted.backdrop(who), painted.portrait(who)]),
    ]
    expect(urls.filter((url) => !existsSync(fileURLToPath(url)))).toEqual([])
    expect(([...SKILLS, 'safeFirstAdd', 'fullEnergy'] as const).filter((id) => !painted.icons[id]?.length)).toEqual([])
  })

  it('상대 투지의 색은 내 투지의 주황과 헷갈리지 않는다', () => {
    for (const who of OPPONENTS) {
      for (const color of [painted.flame[who], actors[who]!.light.fire]) {
        const gap = Math.abs(computeHue(color as string) - computeHue(MY_HEAT_COLOR))
        expect(Math.min(gap, 360 - gap), `${who} ${color}`).toBeGreaterThan(25)
      }
    }
  })
})
