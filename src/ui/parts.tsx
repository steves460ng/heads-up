/** 여러 화면이 함께 쓰는 조각. 크기 단위 u는 화면 폭 360일 때 1px이고, 도트 하나는 2u다. */
import type { CSSProperties, ReactNode } from 'react'
import { SUITS, type Card, type Rank, type Suit } from '../core/cards.ts'
import { CONFIG, isActive, type OpponentId, type SkillId } from '../core/config.ts'
import type { FaceRank, Mood, Pix, Strings, Theme } from '../themes/types.ts'
import { DIGITS } from './digits.ts'
import { useLook } from './theme.tsx'

const u = (n: number) => `calc(var(--u) * ${n})`

/** 도트 배열을 색마다 path 하나로 그린다. */
export function Pixels({ pix, color, className, scale = 1 }: { pix: Pix; color?: string; className?: string; scale?: 1 | 2 }) {
  const width = pix.rows[0]!.length
  const height = pix.rows.length
  const paths = new Map<string, string>()
  pix.rows.forEach((row, y) => {
    for (let x = 0; x < width; ) {
      const dot = row[x]!
      let end = x + 1
      while (row[end] === dot) end++
      if (dot !== '.') paths.set(dot, `${paths.get(dot) ?? ''}M${x} ${y}h${end - x}v1h${x - end}z`)
      x = end
    }
  })
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: u(width * 2 * scale), height: u(height * 2 * scale) }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {[...paths].map(([dot, d]) => (
        <path key={dot} d={d} fill={pix.colors[dot] ?? color} />
      ))}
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
  label?: string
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

export function rankArt(theme: Theme, rank: Rank): Pix {
  return isFace(rank) ? theme.art.ranks[rank] : DIGITS[rank]
}
export const rankName = (text: Strings, rank: number) =>
  isFace(rank as Rank) ? text.ranks[rank as FaceRank] : String(rank)
export const cardName = (text: Strings, card: Card) => `${text.suits[card.suit].name} ${rankName(text, card.rank)}`

export function CardFace({ card, className = '' }: { card: Card; className?: string }) {
  const { theme, text } = useLook()
  const { base, edge } = theme.colors.card
  return (
    <div
      className={`card ${className}`}
      style={{ background: base, '--edge': edge } as CSSProperties}
      role="img"
      aria-label={cardName(text, card)}
    >
      <Pixels pix={rankArt(theme, card.rank)} color={theme.colors.rank[card.suit]} />
      <Pixels pix={theme.art.suits[card.suit]} />
    </div>
  )
}

const BACK_ROWS = Array.from({ length: 38 }, (_, y) =>
  Array.from({ length: 28 }, (_, x) => {
    if (x < 2 || x > 25 || y < 2 || y > 35) return 'e'
    return y % 4 === 1 && x % 4 === (y % 8 === 1 ? 1 : 3) && x > 3 && x < 25 && y > 4 && y < 34 ? 'd' : 'b'
  }).join(''),
)

export function CardBack() {
  const { theme, text } = useLook()
  const { base, edge, dot } = theme.colors.cardBack
  return (
    <div className="card back" role="img" aria-label={text.common.hiddenCard}>
      <Pixels pix={{ rows: BACK_ROWS, colors: { b: base, e: edge, d: dot } }} />
    </div>
  )
}

export function EmptySlot({ color }: { color: string }) {
  const { text } = useLook()
  return <div className="card slot" style={{ color }} role="img" aria-label={text.common.emptySlot} />
}

/** 체력 막대. 도트 단위로 채운다. 조금이라도 남아 있으면 한 칸은 켠다. */
export function HpBar({ now, max, dots, color }: { now: number; max: number; dots: number; color: string }) {
  const { theme } = useLook()
  const { empty, frame, gloss } = theme.colors.bar
  const inner = dots - 2
  const filled = Math.ceil((now * inner) / max)
  const line = (on: string) =>
    `f${Array.from({ length: inner }, (_, i) => (i >= filled || i % 3 === 2 ? 'e' : on)).join('')}f`
  const edge = 'f'.repeat(dots)
  return <Pixels pix={{ rows: [edge, line('g'), line('c'), line('c'), edge], colors: { f: frame, e: empty, g: gloss, c: color } }} />
}

/** 투지는 항상 9칸. */
export function HeatRow({ heat }: { heat: number }) {
  const { theme, text } = useLook()
  const { on, off } = theme.art.heat
  const { max } = CONFIG.heat
  return (
    <div className="heat-row" role="img" aria-label={`${text.resources.heat} ${text.common.outOf(heat, max)}`}>
      {Array.from({ length: max }, (_, i) =>
        i < heat ? (
          <span key={i} className="flame lit">
            <Pixels pix={on[0]} />
            <Pixels pix={on[1]} />
          </span>
        ) : (
          <span key={i} className="flame">
            <Pixels pix={off} />
          </span>
        ),
      )}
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

export function Face({ who, mood, scale }: { who: OpponentId; mood: Mood; scale?: 1 | 2 }) {
  const { theme } = useLook()
  return <Pixels key={mood} scale={scale} pix={theme.art.opponents[who][mood]} className={`face ${mood}`} />
}

export function Stripes() {
  const { theme } = useLook()
  return (
    <div className="stripes" aria-hidden="true">
      {theme.colors.stripes.map((color, i) => (
        <i key={i} style={{ background: color }} />
      ))}
    </div>
  )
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
    isActive(skill) ? CONFIG.skills[skill].lastStreet + 1 : CONFIG.autoSkills[skill].amount,
  )

export function SuitRow() {
  const { theme } = useLook()
  return (
    <div className="suit-row" aria-hidden="true">
      {SUITS.map((suit) => (
        <Pixels key={suit} pix={theme.art.suits[suit]} />
      ))}
    </div>
  )
}
