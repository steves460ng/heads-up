/** 전투 화면의 위쪽: 상대의 모습, 체력, 투지, 공개한 카드 */
import type { Action } from '../../core/ai.ts'
import { getSeenCards, type Battle } from '../../core/battle.ts'
import type { Strings } from '../../themes/types.ts'
import type { Standing } from '../director.ts'
import { CardFace, Face, HeatRow, HpBar } from '../parts.tsx'
import { getFoeAction, type Moment } from '../replay.ts'
import { useLook } from '../theme.tsx'
import { Seat } from './Seat.tsx'

interface Props {
  battle: Battle
  moment: Moment
  standing: Standing
  /** 패를 공개했는지 */
  hasShownHand: boolean
  getMark: (index: number) => string | undefined
}

/** 상대의 모습과 상태 */
export function FoeSide({ battle, moment, standing, hasShownHand, getMark }: Props) {
  const { theme, text } = useLook()
  const isThinking = moment === 'think' || moment === 'settle' || moment === 'ponder'
  return (
    <section className="foe">
      <Face who={battle.opponent} standing={standing} />
      <div className="foe-info">
        <p className="line">
          <Seat battle={battle} side="ai" />
          <span>{text.resources.hp}</span>
          <span data-testid="foe-hp">{text.common.outOf(battle.hp.ai, battle.maxHp.ai)}</span>
        </p>
        <HpBar now={battle.hp.ai} max={battle.maxHp.ai} color={theme.colors.bar.ai} />
        <div className="foe-row">
          <div className="foe-heat">
            <HeatRow heat={battle.heat.ai} />
            <span className="foe-act" aria-live="polite">
              {isThinking ? text.battle.foeThinking : getActionText(getFoeAction(battle), text)}
            </span>
          </div>
          <FoeCards battle={battle} hasShownHand={hasShownHand} getMark={getMark} />
        </div>
      </div>
    </section>
  )
}

/** 공개되었거나 스킬로 본 카드. 나머지는 상대가 손에 들고 있어 그리지 않는다. */
function FoeCards({ battle, hasShownHand, getMark }: Pick<Props, 'battle' | 'hasShownHand' | 'getMark'>) {
  const seenCount = getSeenCards(battle).length
  return (
    <div className="foe-cards">
      {battle.hands.ai.map((card, index) => {
        const isSeen = index < seenCount
        if (!hasShownHand && !isSeen) return null
        return (
          <CardFace
            key={`up${index}`}
            card={card}
            className={isSeen ? 'morph' : `flip n${index}`}
            mark={hasShownHand ? getMark(index) : undefined}
          />
        )
      })}
    </div>
  )
}

/** 상대의 행동을 알리는 말. 아직 행동하지 않았으면 비운다 */
function getActionText(action: Action | null, text: Strings): string {
  if (!action) return ''
  if (action.type === 'fold') return text.battle.foeFolded
  return action.amount ? text.battle.foeBurned(action.amount) : text.battle.foeHeld
}
