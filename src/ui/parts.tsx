/** 여러 화면이 함께 쓰는 조각 */
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { SUITS, type Card, type Rank, type Suit } from '../core/cards.ts'
import { CONFIG, isActive, RARE_SKILL, type OpponentId, type SkillId } from '../core/config.ts'
import type { FaceRank, GoodsId, Strings, Theme } from '../themes/types.ts'
import { Stand, type Standing } from './stage.tsx'
import { useLook } from './theme.tsx'

/** 스킬이나 품목의 그림 */
export function ItemArt({ id }: { id: SkillId | GoodsId }) {
  const { painted, colors } = useLook().theme
  const goods = id === 'safeFirstAdd' || id === 'fullEnergy'
  return (
    <svg className="item-art" viewBox="0 0 32 32" fill={goods ? colors.items[id] : colors.skills[id].base} aria-hidden="true">
      {painted.icons[id].map(([d, fill]) => <path key={d} d={d} fill={fill} />)}
    </svg>
  )
}

export function SuitArt({ suit }: { suit: Suit }) {
  const { painted } = useLook().theme
  return <i className="suit-art" style={{ backgroundImage: `url(${painted.suits[suit].art})`, borderColor: painted.suits[suit].color }} />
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

export function Button(props: {
  surface: Surface
  onClick: () => void
  disabled?: boolean
  className?: string
  pressed?: boolean
  label?: string | undefined
  children: ReactNode
}) {
  const { theme } = useLook()
  const s = props.disabled ? theme.colors.disabled : props.surface
  return (
    <button
      type="button"
      className={`button ${props.className ?? ''}`}
      style={{ '--base': s.base, '--shade': s.shade, color: s.text } as CSSProperties}
      disabled={props.disabled}
      onClick={props.onClick}
      aria-pressed={props.pressed}
      aria-label={props.label}
    >
      {props.children}
    </button>
  )
}

const isFace = (rank: Rank): rank is FaceRank => rank >= 11

export const rankName = (text: Strings, rank: number) =>
  isFace(rank as Rank) ? text.ranks[rank as FaceRank] : String(rank)
export const cardName = (text: Strings, card: Card) => `${text.suits[card.suit].name} ${rankName(text, card.rank)}`

/** mark는 이긴 다섯 장을 두르는 색. unused는 아직 내 패가 아닌 숨긴 카드로, 바탕을 어둡게 한다. */
export function CardFace({ card, className = '', mark, unused = false }: { card: Card; className?: string; mark?: string | undefined; unused?: boolean }) {
  const { theme, text } = useLook()
  const { art, color } = theme.painted.suits[card.suit]
  return (
    <div
      className={`card ${unused ? 'unused' : ''} ${mark ? 'marked' : ''} ${className}`}
      style={{ '--suit': color, '--mark': mark } as CSSProperties}
      role="img"
      aria-label={unused ? `${text.battle.hiddenSlot}: ${cardName(text, card)}` : cardName(text, card)}
    >
      {/* 바탕색은 그림을 읽는 동안 보인다 */}
      <span className="card-front" style={{ background: unused ? theme.colors.disabled.base : theme.colors.card.base }}>
        <img src={art} alt="" />
        <b>{rankName(text, card.rank)}</b>
      </span>
      <span className="card-rear"><img src={theme.painted.cardBack} alt="" /></span>
    </div>
  )
}

export function EmptySlot({ color }: { color: string }) {
  const { text } = useLook()
  return <div className="card slot" style={{ color }} role="img" aria-label={text.common.emptySlot} />
}

/** 값이 바뀌기 바로 전의 값. 처음에는 지금 값과 같다. */
function useBefore(now: number): number {
  const [seen, setSeen] = useState({ now, before: now })
  if (seen.now === now) return seen.before
  setSeen({ now, before: seen.now })
  return seen.now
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

/** 투지는 항상 9칸. */
export function HeatRow({ heat }: { heat: number }) {
  const { text } = useLook()
  const { max } = CONFIG.heat
  const before = useBefore(heat)
  return (
    <div className="heat" role="img" aria-label={`${text.resources.heat} ${text.common.outOf(heat, max)}`}>
      <span className="heat-count"><FlameArt /><b>{heat}</b></span>
      <div className="heat-row">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={i < heat ? 'pip lit' : 'pip'} style={{ '--i': Math.max(0, i - before) } as CSSProperties} />
        ))}
      </div>
    </div>
  )
}

export function EnergyRow({ energy }: { energy: number }) {
  const { theme, text } = useLook()
  const { on, off } = theme.colors.energy
  const { max } = CONFIG.energy
  return (
    <div className="energy-row" role="img" aria-label={`${text.resources.energy} ${text.common.outOf(energy, max)}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} style={{ background: i < energy ? on : off }} />
      ))}
    </div>
  )
}

/** 상대의 모습. stand를 주면 3D 무대에 세우고, 아니면 초상을 건다. */
export function Face({ who, stand }: { who: OpponentId; stand?: Standing }) {
  const { painted } = useLook().theme
  return stand ? <Stand who={who} {...stand} /> : <img className="portrait" src={painted.portrait(who)} alt="" />
}

/** 문양 효과에 들어가는 수치를 채운 설명 */
export function suitEffectText(text: Strings, suit: Suit): string {
  const e = CONFIG.suitEffect
  const amount = { damage: e.damage, resource: e.playerEnergy, heal: e.heal, disrupt: 0 }[suit]
  return text.suits[suit].effect(amount, e.aiStartHeat)
}

/** 수치를 채운 스킬 설명 */
export const skillText = (text: Strings, skill: SkillId): string =>
  text.skills[skill].description(
    isActive(skill) ? CONFIG.streets[CONFIG.skills[skill].lastStreet] : CONFIG.autoSkills[skill].amount,
  )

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
          <span>{skill === RARE_SKILL ? text.pick.rare : isActive(skill) ? text.pick.cost(CONFIG.skills[skill].cost) : text.pick.auto}</span>
        </span>
        <span className="muted">{note ?? skillText(text, skill)}</span>
      </span>
    </>
  )
}

/** 마우스를 올려 두거나 손가락으로 누르고 있으면 소개가 뜰 때까지의 시간(ms) */
const HOVER_MS = 1500
const PRESS_MS = 600

/** 올려 두거나 누르고 있는 스킬. 길게 누른 뒤 손을 떼도 스킬은 써지지 않는다. */
export function useSkillHold() {
  const [held, setHeld] = useState<SkillId | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const pressed = useRef(false)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const wait = (skill: SkillId, ms: number, press: boolean) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      pressed.current = press
      setHeld(skill)
    }, ms)
  }
  const end = () => {
    window.clearTimeout(timer.current)
    setHeld(null)
  }
  const isMouse = (e: PointerEvent) => e.pointerType === 'mouse'
  const bind = (skill: SkillId) => ({
    onPointerEnter: (e: PointerEvent) => { if (isMouse(e)) wait(skill, HOVER_MS, false) },
    onPointerDown: (e: PointerEvent) => {
      pressed.current = false
      if (!isMouse(e)) wait(skill, PRESS_MS, true)
    },
    onPointerUp: (e: PointerEvent) => { if (!isMouse(e)) end() },
    onPointerLeave: end,
    onPointerCancel: end,
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
    onClickCapture: (e: MouseEvent) => {
      if (pressed.current) e.stopPropagation()
      pressed.current = false
    },
  })
  return { held, bind }
}

export function SuitRow() {
  return (
    <div className="suit-row" aria-hidden="true">
      {SUITS.map((suit) => (
        <SuitArt key={suit} suit={suit} />
      ))}
    </div>
  )
}
