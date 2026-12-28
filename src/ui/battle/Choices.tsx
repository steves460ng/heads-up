/** 전투 화면의 아래쪽: 지금 족보, 스킬, 투지, 후퇴 버튼 */
import type { Action } from '../../core/ai.ts'
import { canFold, computeDamageIfWin, getMaxBurn, getRevealedBoard, isHeld, type Battle } from '../../core/battle.ts'
import type { ActiveSkillId } from '../../core/config.ts'
import { getScoreCategory, getScoreTopRank, scorePlay } from '../../core/hand.ts'
import { computeFoldDamage } from '../../core/rules.ts'
import type { Strings } from '../../themes/types.ts'
import { Button, FlameArt, getRankName } from '../parts.tsx'
import type { Moment } from '../replay.ts'
import { useLook } from '../theme.tsx'
import { SkillSlots } from './SkillSlots.tsx'

interface Props {
  battle: Battle
  moment: Moment
  onAct: (action: Action) => void
  onPick: (skill: ActiveSkillId) => void
}

/** 행동을 고르는 칸. 연출하는 동안에도 자리는 그대로 두고 누를 수만 없게 한다 */
export function Choices({ battle, moment, onAct, onPick }: Props) {
  const { text } = useLook()
  const isBusy = moment !== 'choose'
  return (
    <>
      <HandLine battle={battle} />
      <SkillSlots battle={battle} isBusy={isBusy} onPick={onPick} />
      <p className="line">{getAskText(battle, moment, text)}</p>
      <BurnButtons battle={battle} isBusy={isBusy} onAct={onAct} />
      <FoldButton battle={battle} isBusy={isBusy} onAct={onAct} />
    </>
  )
}

/** 지금 내 족보와, 이대로 이기면 줄 피해 */
function HandLine({ battle }: { battle: Battle }) {
  const { theme, text } = useLook()
  const score = scorePlay(battle.hands.player, getRevealedBoard(battle))
  const handName = text.hands[getScoreCategory(score)]
  return (
    <p className="line hand-line">
      <span style={{ color: theme.colors.accent }}>
        {text.battle.handName(handName, getRankName(text, getScoreTopRank(score)))}
      </span>
      <span>{text.battle.damageIfWin(computeDamageIfWin(battle, 'player'))}</span>
    </p>
  )
}

/** 상대가 먼저 행동하는 동안의 장면 */
const FOE_OPENS: readonly Moment[] = ['toss', 'settle', 'ponder', 'open']

/** 누구 차례이고 무엇에 답하는지 */
function getAskText(battle: Battle, moment: Moment, text: Strings): string {
  const { foeFirst, askBurnHeld, askFirst, askAnswer, askAnswerHeld } = text.battle
  if (FOE_OPENS.includes(moment)) return foeFirst
  if (isHeld(battle, 'player')) return askBurnHeld
  if (battle.first !== 'ai') return askFirst
  const { opened } = battle
  return opened?.type === 'burn' && opened.amount ? askAnswer(opened.amount) : askAnswerHeld
}

type ButtonsProps = Pick<Props, 'battle' | 'onAct'> & { isBusy: boolean }

/** 참기와 투지 1, 2, 3 */
function BurnButtons({ battle, isBusy, onAct }: ButtonsProps) {
  const { theme, text } = useLook()
  const { colors } = theme
  const maxBurn = getMaxBurn(battle, 'player')
  return (
    <div className="burns">
      <Button surface={colors.panel} disabled={isBusy} onClick={() => onAct({ type: 'burn', amount: 0 })}>
        {text.battle.hold}
      </Button>
      {colors.burn.map((surface, index) => {
        const amount = index + 1
        return (
          <Button
            key={amount}
            surface={surface}
            disabled={isBusy || amount > maxBurn}
            label={`${text.resources.heat} ${text.battle.burn(amount)}`}
            onClick={() => onAct({ type: 'burn', amount })}
          >
            <span className="flames">
              {Array.from({ length: amount }, (_, order) => (
                <FlameArt key={order} />
              ))}
            </span>
            <span>{text.battle.burn(amount)}</span>
          </Button>
        )
      })}
    </div>
  )
}

/** 후퇴. 잃을 체력을 미리 알리고, 물러나면 쓰러질 때는 더 크게 알린다 */
function FoldButton({ battle, isBusy, onAct }: ButtonsProps) {
  const { theme, text } = useLook()
  const isAllowed = canFold(battle, 'player')
  const cost = computeFoldDamage(battle.heat.ai, battle.street)
  const isFatal = isAllowed && cost >= battle.hp.player && !battle.canSurvive

  const getNote = () => {
    if (isFatal) return text.battle.foldDown
    return isAllowed ? text.battle.foldDetail(cost) : text.battle.foldHeld
  }
  // 버튼이 좁아 잃을 체력만 적는다. 자세한 말은 label에 있다.
  const getShortNote = () => {
    if (isFatal) return text.battle.foldDown
    return isAllowed && `${text.resources.hp} -${cost}`
  }
  return (
    <Button
      className={`wide ${isFatal ? 'fatal' : ''}`}
      surface={theme.colors.fold}
      disabled={isBusy || !isAllowed}
      label={`${text.battle.fold}: ${getNote()}`}
      onClick={() => onAct({ type: 'fold' })}
    >
      <span>{text.battle.fold}</span>
      <span>{getShortNote()}</span>
    </Button>
  )
}
