/** 스킬을 누른 뒤 어느 카드에 쓸지 고르거나 정말 쓸지 묻는다. */
import { getCatchPercent, listSkillOptions, makeChangedCard, type Battle, type SkillUse } from '../../core/battle.ts'
import type { ActiveSkillId } from '../../core/config.ts'
import type { Strings } from '../../themes/types.ts'
import { Button, getCardName, getRankName, SuitArt } from '../parts.tsx'
import { useLook } from '../theme.tsx'

interface Props {
  battle: Battle
  skill: ActiveSkillId
  onUse: (use: SkillUse) => void
  onCancel: () => void
}
/** 카드를 고르지 않고 바로 쓰는 것과, 내 카드 한 장에 쓰는 것 */
type CardUse = Extract<SkillUse, { index: number }>
const isCardUse = (use: SkillUse): use is CardUse => 'index' in use

/** 고를 수 있는 카드와 취소 버튼 */
export function SkillPicker({ battle, skill, onUse, onCancel }: Props) {
  const { theme, text } = useLook()
  const options = listSkillOptions(battle, skill)
  return (
    <>
      <p className="line picker-title">{options.length ? getTitle(battle, skill, text) : text.battle.noOption}</p>
      <div className={`options ${skill}`}>
        {options.map((use, index) =>
          isCardUse(use) ? (
            <CardOption key={index} battle={battle} use={use} onUse={onUse} />
          ) : (
            <Button key={index} surface={theme.colors.primary} onClick={() => onUse(use)}>
              {text.battle.useIt}
            </Button>
          ),
        )}
      </div>
      <Button className="wide" surface={theme.colors.panel} onClick={onCancel}>
        {text.common.cancel}
      </Button>
    </>
  )
}

/** 스킬마다 무엇을 골라야 하는지 */
function getTitle(battle: Battle, skill: ActiveSkillId, text: Strings): string {
  const { confirmAdd, chooseRank, chooseSuit, chooseSwap, confirmPeek } = text.battle
  const titles: Record<ActiveSkillId, string> = {
    addCard: confirmAdd(getCatchPercent(battle)),
    raiseRank: chooseRank,
    changeSuit: chooseSuit,
    swapCard: chooseSwap,
    peekCard: confirmPeek,
  }
  return titles[skill]
}

/** 바뀐 뒤의 카드를 보여 주는 버튼. 새로 뽑을 카드는 모르므로 버릴 카드를 보여 준다. */
function CardOption({ battle, use, onUse }: { battle: Battle; use: CardUse; onUse: (use: SkillUse) => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const card = battle.hands.player[use.index]!
  const changedCard = use.skill === 'swapCard' ? null : makeChangedCard(battle, use)
  const shownCard = changedCard ?? card
  const cardName = getCardName(text, card)
  return (
    <Button
      surface={{ base: colors.card.base, shade: colors.card.edge, text: colors.background }}
      label={changedCard ? `${cardName} → ${getCardName(text, changedCard)}` : cardName}
      onClick={() => onUse(use)}
    >
      <span className="mini-card">
        <b>{getRankName(text, shownCard.rank)}</b>
        <SuitArt suit={shownCard.suit} />
      </span>
    </Button>
  )
}
