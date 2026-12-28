/** 전투 화면의 가운데: 내 카드, 체력, 마나, 투지, 발동한 자동 스킬 */
import { healOnWin, type Battle, type SkillUse } from '../../core/battle.ts'
import type { Card } from '../../core/cards.ts'
import { AUTO_SKILLS, type AutoSkillId } from '../../core/config.ts'
import { useFirstValue } from '../effects.tsx'
import { CardFace, EmptySlot, EnergyRow, HeatRow, HpBar } from '../parts.tsx'
import { useLook } from '../theme.tsx'
import { listFiredSkills } from './roundFacts.ts'
import { Seat } from './Seat.tsx'

interface Props {
  battle: Battle
  /** 지금 연출하는 스킬 */
  use: SkillUse | null
  getMark: (index: number) => string | undefined
}

/** 내 카드와 상태 */
export function MySide(props: Props) {
  const { battle } = props
  const { theme, text } = useLook()
  return (
    <section className="mine">
      <MyCards {...props} />
      <div className="mine-info">
        <p className="line">
          <Seat battle={battle} side="player" />
          <span>{text.resources.hp}</span>
          <span data-testid="my-hp">{text.common.outOf(battle.hp.player, battle.maxHp.player)}</span>
        </p>
        <HpBar now={battle.hp.player} max={battle.maxHp.player} color={theme.colors.bar.player} />
        <div className="line energy">
          <span>{text.resources.energy}</span>
          <EnergyRow energy={battle.energy} />
        </div>
        <HeatRow heat={battle.heat.player} />
        <FiredSkills battle={battle} />
      </div>
    </section>
  )
}

/** 스킬이 노리는 카드인지. 더하는 스킬은 세 번째 자리를 노린다 */
function isTargeted(use: SkillUse | null, index: number): boolean {
  if (!use) return false
  if ('index' in use) return use.index === index
  return use.skill === 'addCard' && index === 2
}

/** 손의 두 장과 세 번째 자리. 세 번째에는 더한 카드나 숨긴 카드가 놓인다 */
function MyCards({ battle, use, getMark }: Props) {
  const { theme, text } = useLook()
  const { colors } = theme
  const [firstCard, secondCard, addedCard] = battle.hands.player
  const thirdCard = addedCard ?? battle.hidden

  const drawCard = (index: number, card: Card) => (
    <HandCard
      // 카드가 바뀌면 key도 바뀌어 새로 나타난다.
      key={`${battle.round}-${index}-${card.rank}${card.suit}`}
      card={card}
      isChanged={battle.usedSkill !== null}
      isTarget={isTargeted(use, index)}
      mark={getMark(index)}
      isUnused={index === 2 && !addedCard}
    />
  )
  const getThirdLabel = () => {
    if (addedCard) return text.battle.addedSlot
    return battle.hidden ? text.battle.hiddenSlot : text.battle.noThirdSlot
  }
  return (
    <div className="mine-cards">
      <p className="line slots">
        <span>{text.battle.myHand}</span>
        <span className="muted">{getThirdLabel()}</span>
      </p>
      {drawCard(0, firstCard!)}
      {drawCard(1, secondCard!)}
      {thirdCard ? (
        <div className="third" style={{ outlineColor: addedCard ? 'transparent' : colors.muted }}>
          {drawCard(2, thirdCard)}
        </div>
      ) : (
        <EmptySlot color={colors.panel.base} />
      )}
    </div>
  )
}

interface HandCardProps {
  card: Card
  isChanged: boolean
  isTarget: boolean
  mark: string | undefined
  isUnused: boolean
}
/** 새로 받은 카드는 놓이고, 스킬로 바뀐 카드는 뒤집히며 나타난다. */
function HandCard({ card, isChanged, isTarget, mark, isUnused }: HandCardProps) {
  const enterClass = useFirstValue(isChanged ? 'morph' : 'deal')
  return <CardFace card={card} className={isTarget ? 'target' : enterClass} mark={mark} isUnused={isUnused} />
}

/** 방금 발동한 자동 스킬의 이름. 발동한 순간에만 보이지만 자리는 늘 차지한다. */
function FiredSkills({ battle }: { battle: Battle }) {
  const { theme, text } = useLook()
  const { result } = battle
  const fired = listFiredSkills(battle)
  const getHealText = (skill: AutoSkillId) =>
    skill === 'healOnWin' && result?.kind === 'showdown' && ` +${healOnWin(battle, 'player', result.damage)}`
  return (
    <p className="autos">
      {AUTO_SKILLS.filter((skill) => fired.includes(skill)).map((skill) => (
        <span key={skill} className="fired" style={{ color: theme.colors.skills[skill].base }}>
          {text.skills[skill].name}
          {getHealText(skill)}
        </span>
      ))}
    </p>
  )
}
