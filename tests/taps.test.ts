import { describe, expect, it } from 'vitest'
import { strayTaps } from '../src/ui/taps.ts'

const tap = (on: string, at: number, x = 100, y = 100) => ({ on, at, x, y })

describe('두 번 톡톡 누르기', () => {
  it('화면이 바뀐 자리에 이어서 떨어진 누름은 막고, 계속 두드리면 다시 눌린다', () => {
    const stray = strayTaps()
    expect([tap('다음', 0), tap('투지', 150), tap('투지', 300), tap('투지', 600)].map(stray)).toEqual([false, true, true, false])
  })
  it('같은 버튼을 거듭 누르거나 다른 자리를 빨리 누르는 것은 막지 않는다', () => {
    const stray = strayTaps()
    expect([tap('켜기', 0), tap('켜기', 100), tap('끄기', 200, 200)].map(stray)).toEqual([false, false, false])
  })
})
