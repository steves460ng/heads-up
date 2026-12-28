/** 화면이 바뀐 자리에 잘못 떨어진 누름을 가려내는지 */
import { describe, expect, it } from 'vitest'
import { createStrayTapFilter } from '../src/ui/taps.ts'

/** 버튼 하나를 누른 것 */
const makeTap = (target: string, at: number, x = 100, y = 100) => ({ target, at, x, y })

describe('두 번 톡톡 누르기', () => {
  it('화면이 바뀐 자리에 이어서 떨어진 누름은 막고, 계속 두드리면 다시 눌린다', () => {
    const isStray = createStrayTapFilter()
    expect([makeTap('다음', 0), makeTap('투지', 150), makeTap('투지', 300), makeTap('투지', 600)].map(isStray)).toEqual(
      [false, true, true, false],
    )
  })
  it('같은 버튼을 거듭 누르거나 다른 자리를 빨리 누르는 것은 막지 않는다', () => {
    const isStray = createStrayTapFilter()
    expect([makeTap('켜기', 0), makeTap('켜기', 100), makeTap('끄기', 200, 200)].map(isStray)).toEqual([
      false,
      false,
      false,
    ])
  })
})
