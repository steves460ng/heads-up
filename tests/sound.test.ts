import { describe, expect, it, vi } from 'vitest'
import { notesOf, wakeSound, type Cue } from '../src/ui/sound.ts'

const all: Cue[] = [
  { cue: 'deal', count: 3 }, { cue: 'burn', amount: 0 }, { cue: 'burn', amount: 3 },
  ...(['toss', 'skill', 'flip', 'strike', 'block', 'caught', 'buy', 'revive', 'victory', 'defeat'] as const).map((cue) => ({ cue })),
  ...[0, 4, 25, 60].flatMap((damage) => [true, false].map((down): Cue => ({ cue: 'hit', damage, good: true, down }))),
]

describe('효과음', () => {
  it('모든 소리가 만들 수 있는 값이고 2초 안에 끝난다', () => {
    for (const cue of all) {
      for (const pace of [1, 0.4]) {
        const notes = notesOf(cue, pace)
        expect(notes.length).toBeGreaterThan(0)
        for (const { at, long, from, to = from, volume = 1 } of notes) {
          expect(at).toBeGreaterThanOrEqual(0)
          expect(long).toBeGreaterThan(0)
          expect(at + long).toBeLessThan(2)
          // 높이가 0이면 브라우저가 오류를 낸다.
          expect(Math.min(from, to)).toBeGreaterThan(20)
          expect(volume).toBeLessThanOrEqual(2.5)
        }
      }
    }
  })
  it('피해가 클수록 길게 울린다', () => {
    const long = (damage: number) => notesOf({ cue: 'hit', damage, good: true, down: false }, 1)[1]!.long
    expect(long(25)).toBeGreaterThan(long(5))
  })
  it('끊긴 소리는 까닭이 무엇이든 누르면 다시 켠다', () => {
    const context = { state: 'running', resume: vi.fn(() => Promise.resolve()) }
    vi.stubGlobal('AudioContext', function () { return context })
    wakeSound()
    expect(context.resume).not.toHaveBeenCalled()
    for (const state of ['suspended', 'interrupted']) {
      context.state = state
      wakeSound()
    }
    expect(context.resume).toHaveBeenCalledTimes(2)
    vi.unstubAllGlobals()
  })
})
