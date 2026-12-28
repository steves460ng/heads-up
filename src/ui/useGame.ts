/** 플레이어의 행동을 게임에 적용하고, 저장한 뒤 연출한다. */
import { formatLocalDate, makeDaily, step, type Game, type GameAction } from '../core/run.ts'
import type { SaveData } from '../core/save.ts'
import { useReplay } from './useReplay.ts'
import { useSavedGame } from './useSavedGame.ts'

/** 하루 부활 횟수를 세는 기준이 되는 오늘 날짜 */
export const getToday = () => formatLocalDate(new Date())

/** 저장에서 게임을 진행하는 데 필요한 것만 꺼낸다 */
const makeGameFromSave = (data: SaveData): Game => ({
  run: data.run,
  daily: data.daily ?? makeDaily(getToday()),
  cleared: data.cleared,
  records: data.records,
  revives: data.revives,
})

export type GameControl = ReturnType<typeof useGame>

/** 저장, 진행, 연출을 하나로 묶는다 */
export function useGame(onInterrupt: () => void) {
  const saved = useSavedGame(() => {
    replay.clear()
    onInterrupt()
  })
  const replay = useReplay(() => saved.latest.current.settings)

  /** 지금 진행에서 일부만 바꿔 저장한다 */
  const change = (changes: Partial<SaveData>) => saved.store({ ...saved.latest.current, ...changes })

  /** 행동을 적용한다. 연출 중이거나 할 수 없는 행동이면 아무 일도 없다 */
  const send = (action: GameAction) => {
    if (replay.isPlaying()) return
    if (action.type === 'continue' && replay.hasJustEnded()) return
    const before = makeGameFromSave(saved.latest.current)
    const after = step(before, action, getToday())
    if (after === before) return
    // 결과를 먼저 저장하고 나서 연출한다. 중간에 새로고침해도 결과는 그대로다.
    if (change(after)) replay.play(action, before, after)
  }

  return { ...saved, replay, change, send, game: makeGameFromSave(saved.data) }
}
