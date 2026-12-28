/** 여러 화면이 함께 쓰는 조각 */
import { useState, type CSSProperties, type ReactNode } from 'react'
import { SUITS, type Card, type Suit } from '../core/cards.ts'
import { CONFIG, isActive, RARE_SKILL, type OpponentId, type SkillId } from '../core/config.ts'
import type { FaceRank, GoodsId, Strings, Theme } from '../themes/types.ts'
import type { Standing } from './director.ts'
import { Stand } from './stage.tsx'
import { useLook } from './theme.tsx'

/** 스킬이나 품목의 그림 */
export function ItemArt({ id }: { id: SkillId | GoodsId }) {
  const { painted, colors } = useLook().theme
  const isGoods = id === 'safeFirstAdd' || id === 'fullEnergy'
  return (
    <svg
      className="item-art"
      viewBox="0 0 32 32"
      fill={isGoods ? colors.items[id] : colors.skills[id].base}
      aria-hidden="true"
    >
      {painted.icons[id].map(([path, fill]) => (
        <path key={path} d={path} fill={fill} />
      ))}
    </svg>
  )
}

/** 문양의 그림 */
export function SuitArt({ suit }: { suit: Suit }) {
  const { art, color } = useLook().theme.painted.suits[suit]
  return <i className="suit-art" style={{ backgroundImage: `url(${art})`, borderColor: color }} />
}

/** 투지 하나 */
export function FlameArt() {
  const { painted } = useLook().theme
  return (
    <svg className="flame-art" viewBox="0 0 24 28" aria-hidden="true">
      <path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 3-6 4-10 2 2 3 3 3 5 2-3 3-7 2-12Z" />
      <path d={painted.spark} />
    </svg>
  )
}

type Surface = Theme['colors']['panel']

/** 테마의 색을 입힌 버튼. label은 글자만으로 뜻이 모자랄 때 화면 낭독기가 대신 읽는다 */
export function Button(props: {
  surface: Surface
  onClick: () => void
  disabled?: boolean
  className?: string
  /** 여러 개 중 하나를 고르는 버튼일 때 지금 골라져 있는지 */
  isPressed?: boolean
  label?: string | undefined
  children: ReactNode
}) {
  const { theme } = useLook()
  const surface = props.disabled ? theme.colors.disabled : props.surface
  return (
    <button
      type="button"
      className={`button ${props.className ?? ''}`}
      style={{ '--base': surface.base, '--shade': surface.shade, color: surface.text } as CSSProperties}
      disabled={props.disabled}
      onClick={props.onClick}
      aria-pressed={props.isPressed}
      aria-label={props.label}
    >
      {props.children}
    </button>
  )
}

/** 숫자 대신 이름으로 부르는 카드인지 */
const isFaceRank = (rank: number): rank is FaceRank => rank >= 11

/** 화면에 쓰는 숫자나 그림 카드의 이름 */
export const getRankName = (text: Strings, rank: number) => (isFaceRank(rank) ? text.ranks[rank] : String(rank))

/** 문양과 숫자를 붙인 카드의 이름 */
export const getCardName = (text: Strings, card: Card) =>
  `${text.suits[card.suit].name} ${getRankName(text, card.rank)}`

interface CardFaceProps {
  card: Card
  className?: string
  /** 족보를 이루는 카드를 두르는 색 */
  mark?: string | undefined
  /** 아직 내 패가 아닌 숨긴 카드. 바탕을 어둡게 한다 */
  isUnused?: boolean
}
/** 앞면이 보이는 카드 */
export function CardFace({ card, className = '', mark, isUnused = false }: CardFaceProps) {
  const { theme, text } = useLook()
  const { art, color } = theme.painted.suits[card.suit]
  return (
    <div
      className={`card ${isUnused ? 'unused' : ''} ${mark ? 'marked' : ''} ${className}`}
      style={{ '--suit': color, '--mark': mark } as CSSProperties}
      role="img"
      aria-label={isUnused ? `${text.battle.hiddenSlot}: ${getCardName(text, card)}` : getCardName(text, card)}
    >
      {/* 바탕색은 그림을 읽는 동안 보인다 */}
      <span
        className="card-front"
        style={{ background: isUnused ? theme.colors.disabled.base : theme.colors.card.base }}
      >
        <img src={art} alt="" />
        <b>{getRankName(text, card.rank)}</b>
      </span>
      <span className="card-rear">
        <img src={theme.painted.cardBack} alt="" />
      </span>
    </div>
  )
}

/** 카드가 놓일 빈자리 */
export function EmptySlot({ color }: { color: string }) {
  const { text } = useLook()
  return <div className="card slot" style={{ color }} role="img" aria-label={text.common.emptySlot} />
}

/** 값이 바뀌기 바로 전의 값. 처음에는 지금 값과 같다. */
function usePreviousValue(value: number): number {
  const [seen, setSeen] = useState({ value, previous: value })
  if (seen.value === value) return seen.previous
  setSeen({ value, previous: seen.value })
  return seen.value
}

/** 체력 막대. 줄어든 만큼은 잠시 밝게 남았다가 사라진다. */
export function HpBar({ now, max, color }: { now: number; max: number; color: string }) {
  return (
    <div className="hp-bar">
      <i className="lost" style={{ transform: `scaleX(${now / max})` }} />
      <i style={{ transform: `scaleX(${now / max})`, '--bar': color } as CSSProperties} />
    </div>
  )
}

/** 투지의 숫자와 막대. 새로 켜지는 칸은 차례로 켜진다 */
export function HeatRow({ heat }: { heat: number }) {
  const { text } = useLook()
  const { max } = CONFIG.heat
  const previousHeat = usePreviousValue(heat)
  return (
    <div className="heat" role="img" aria-label={`${text.resources.heat} ${text.common.outOf(heat, max)}`}>
      <span className="heat-count">
        <FlameArt />
        <b>{heat}</b>
      </span>
      <div className="heat-row">
        {Array.from({ length: max }, (_, index) => (
          <span
            key={index}
            className={index < heat ? 'pip lit' : 'pip'}
            style={{ '--order': Math.max(0, index - previousHeat) } as CSSProperties}
          />
        ))}
      </div>
    </div>
  )
}

/** 마나 칸 */
export function EnergyRow({ energy }: { energy: number }) {
  const { theme, text } = useLook()
  const colors = theme.colors.energy
  const { max } = CONFIG.energy
  return (
    <div className="energy-row" role="img" aria-label={`${text.resources.energy} ${text.common.outOf(energy, max)}`}>
      {Array.from({ length: max }, (_, index) => (
        <span key={index} style={{ background: index < energy ? colors.on : colors.off }} />
      ))}
    </div>
  )
}

/** 상대의 모습. standing을 주면 3D 무대에 세우고, 아니면 초상을 건다. */
export function Face({ who, standing }: { who: OpponentId; standing?: Standing }) {
  const { painted } = useLook().theme
  return standing ? <Stand who={who} {...standing} /> : <img className="portrait" src={painted.portrait(who)} alt="" />
}

/** 문양 효과에 들어가는 수치를 채운 설명 */
export function getSuitEffectText(text: Strings, suit: Suit): string {
  const { damage, playerEnergy, heal, aiStartHeat } = CONFIG.suitEffect
  const amounts: Record<Suit, number> = { damage, resource: playerEnergy, heal, disrupt: 0 }
  return text.suits[suit].effect(amounts[suit], aiStartHeat)
}

/** 수치를 채운 스킬 설명 */
export const getSkillText = (text: Strings, skill: SkillId): string =>
  text.skills[skill].description(
    isActive(skill) ? CONFIG.streets[CONFIG.skills[skill].lastStreet] : CONFIG.autoSkills[skill].amount,
  )

/** 스킬 이름 옆에 붙이는 말: 희귀, 드는 마나, 자동 */
export function getSkillTag(text: Strings, skill: SkillId): string {
  if (skill === RARE_SKILL) return text.pick.rare
  return isActive(skill) ? text.pick.cost(CONFIG.skills[skill].cost) : text.pick.auto
}

/** 스킬의 그림, 이름, 비용, 설명 */
export function SkillInfo({ skill, note }: { skill: SkillId; note?: string }) {
  const { theme, text } = useLook()
  return (
    <>
      <span className="icon">
        <ItemArt id={skill} />
      </span>
      <span className="row-text">
        <span className="row-head">
          <b style={{ color: theme.colors.skills[skill].base }}>{text.skills[skill].name}</b>
          <span>{getSkillTag(text, skill)}</span>
        </span>
        <span className="muted">{note ?? getSkillText(text, skill)}</span>
      </span>
    </>
  )
}

/** 이름표와 값을 양끝에 둔 한 줄 */
export function Fact({ label, value, isDim = false }: { label: string; value: string; isDim?: boolean }) {
  return (
    <p className={`line ${isDim ? 'muted' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </p>
  )
}

/** 제목이 붙은 상자 */
export function Box({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useLook().theme
  return (
    <section>
      <h3 style={{ color: colors.accent }}>{title}</h3>
      <div className="receipt" style={{ background: colors.panel.base }}>
        {children}
      </div>
    </section>
  )
}

/** 여러 값 중 하나를 고르는 버튼 줄 */
export function Choice<T extends string | number | null>(props: {
  title: string
  values: readonly T[]
  chosen: T
  getName: (value: T) => string
  onChoose: (value: T) => void
}) {
  const { colors } = useLook().theme
  return (
    <section>
      <p className="muted">{props.title}</p>
      <div className="choice">
        {props.values.map((value) => (
          <Button
            key={String(value)}
            surface={value === props.chosen ? colors.skills.addCard : colors.panel}
            isPressed={value === props.chosen}
            onClick={() => props.onChoose(value)}
          >
            {props.getName(value)}
          </Button>
        ))}
      </div>
    </section>
  )
}

/** 문양 네 개를 늘어놓은 장식 */
export function SuitRow() {
  return (
    <div className="suit-row" aria-hidden="true">
      {SUITS.map((suit) => (
        <SuitArt key={suit} suit={suit} />
      ))}
    </div>
  )
}
