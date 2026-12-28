/** 선공 동전의 자리 */
import type { Battle, Side } from '../../core/battle.ts'
import { useLook } from '../theme.tsx'

/** 선공이 아니면 빈 자리만 남겨 체력 글자가 움직이지 않는다. */
export function Seat({ battle, side }: { battle: Battle; side: Side }) {
  const { text } = useLook()
  return (
    <span className="seat">
      {battle.first === side && (
        <em key={battle.round} className="coin">
          {text.battle.first}
        </em>
      )}
    </span>
  )
}
