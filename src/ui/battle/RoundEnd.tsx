/** 라운드가 끝날 때 아래쪽에 나오는 것: 견주는 두 족보와 결과 내역 */
import type { CSSProperties } from 'react'
import { isBattleOver, type Battle, type Side } from '../../core/battle.ts'
import { getScoreCategory, scorePlay } from '../../core/hand.ts'
import { Button } from '../parts.tsx'
import { useLook } from '../theme.tsx'
import { makeReceipt, type Receipt } from './receipt.ts'

/** 두 패를 견주어 보여 준다. 상대 족보는 카드가 다 뒤집힌 뒤에 나온다. */
export function Versus({ battle, winner }: { battle: Battle; winner: Side | null }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const getHandName = (side: Side) => text.hands[getScoreCategory(scorePlay(battle.hands[side], battle.board))]
  const getColor = (side: Side) => {
    if (!winner) return colors.text
    if (winner !== side) return colors.muted
    return side === 'player' ? colors.accent : colors.danger
  }
  return (
    <div className="versus">
      <p>{text.round.foeHand}</p>
      <p className="big late" style={{ color: getColor('ai') }}>
        {getHandName('ai')}
      </p>
      <p>{text.battle.myHand}</p>
      <p className="big" style={{ color: getColor('player') }}>
        {getHandName('player')}
      </p>
    </div>
  )
}

/** 결과의 제목, 내역, 다음으로 가는 버튼 */
export function RoundResultPanel({ battle, onContinue }: { battle: Battle; onContinue: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const receipt = makeReceipt(battle, text)
  return (
    <>
      <h2 className="round-title" role="status" style={{ color: receipt.isGood ? colors.accent : colors.text }}>
        {receipt.title}
      </h2>
      <ReceiptLines receipt={receipt} />
      <Button className="wide" surface={colors.primary} onClick={onContinue}>
        {isBattleOver(battle) ? text.round.finish : text.round.next}
      </Button>
    </>
  )
}

/** 피해의 조각과 합계. 한 줄씩 차례로 나타난다 */
function ReceiptLines({ receipt: { lines, total, note } }: { receipt: Receipt }) {
  const { colors } = useLook().theme
  return (
    <div className="receipt" style={{ background: colors.panel.base }}>
      {lines.map(([label, value], order) => (
        <p className="line item" key={label} style={{ '--order': order } as CSSProperties}>
          <span>{label}</span>
          <span>{value}</span>
        </p>
      ))}
      {total && (
        <p className="line total item" style={{ borderColor: colors.muted, '--order': lines.length } as CSSProperties}>
          <span>{total.label}</span>
          <strong style={{ color: colors.danger }}>{total.damage}</strong>
        </p>
      )}
      {note && <p className="note">{note}</p>}
    </div>
  )
}
