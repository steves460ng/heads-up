import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SUITS } from '../src/core/cards.ts'
import { OPPONENTS, SKILLS } from '../src/core/config.ts'
import type { Actor } from '../src/stage/types.ts'
import { THEMES } from '../src/themes/index.ts'

/** 색상환에서의 각도(0~360) */
function hue(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b)
  const h = max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d
  return (h * 60 + 360) % 360
}

const ACTORS = import.meta.glob<{ ACTORS: Record<string, Actor> }>('../src/themes/*/painted/actors.ts', { eager: true })

describe('그림', () => {
  it('초상과 문양은 테마를 통틀어 모두 다르다', () => {
    const urls = THEMES.flatMap(({ painted }) => [...OPPONENTS.map(painted.portrait), ...SUITS.map((s) => painted.suits[s].art)])
    expect(new Set(urls.map((url) => readFileSync(fileURLToPath(url), 'base64'))).size).toBe(THEMES.length * (OPPONENTS.length + SUITS.length))
  })
})

describe.each(THEMES)('$id 테마의 그림', ({ id, painted }) => {
  const actors = ACTORS[`../src/themes/${id}/painted/actors.ts`]!.ACTORS

  it('쓰는 그림이 모두 있다', () => {
    const urls = [painted.cardBack, ...SUITS.map((s) => painted.suits[s].art), ...OPPONENTS.flatMap((who) => [painted.backdrop(who), painted.portrait(who)])]
    expect(urls.filter((url) => !existsSync(fileURLToPath(url)))).toEqual([])
    expect(([...SKILLS, 'safeFirstAdd', 'fullEnergy'] as const).filter((s) => !painted.icons[s]?.length)).toEqual([])
  })

  it('상대 투지의 색은 내 투지의 주황과 헷갈리지 않는다', () => {
    for (const who of OPPONENTS) {
      for (const color of [painted.flame[who], actors[who]!.light.fire]) {
        const gap = Math.abs(hue(color as string) - hue('#ff8a2a'))
        expect(Math.min(gap, 360 - gap), `${who} ${color}`).toBeGreaterThan(25)
      }
    }
  })
})
