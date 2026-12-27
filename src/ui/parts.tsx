/** 여러 화면이 함께 쓰는 조각. 크기 단위 u는 화면 폭 360일 때 1px이고, 도트 하나는 2u다. */
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { SUITS, type Card, type Rank, type Suit } from '../core/cards.ts'
import { CONFIG, isActive, RARE_SKILL, type OpponentId, type SkillId } from '../core/config.ts'
import type { FaceRank, GoodsId, Mood, Pix, Strings, Theme } from '../themes/types.ts'
import { DIGITS } from './digits.ts'
import { Stand, type Standing } from './stage.tsx'
import { useLook } from './theme.tsx'

const u = (n: number) => `calc(var(--u) * ${n})`

/** 도트 배열을 색마다 path 하나로 그린다. */
export function Pixels({ pix, color, className, scale = 1 }: { pix: Pix; color?: string; className?: string; scale?: 1 | 2 | 4 }) {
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

/** 스킬이나 품목의 그림 */
export function ItemArt({ id }: { id: SkillId | GoodsId }) {
  const { painted, art, colors } = useLook().theme
  const goods = id === 'safeFirstAdd' || id === 'fullEnergy'
  if (!painted) return <Pixels pix={goods ? art.items[id] : art.skills[id]} />
  return (
    <svg className="item-art" viewBox="0 0 32 32" fill={goods ? colors.items[id] : colors.skills[id].base} aria-hidden="true">
      {painted.icons[id].map(([d, fill]) => <path key={d} d={d} fill={fill} />)}
    </svg>
  )
}

export function SuitArt({ suit }: { suit: Suit }) {
  const { painted, art } = useLook().theme
  if (!painted) return <Pixels pix={art.suits[suit]} />
  return <i className="suit-art" style={{ backgroundImage: `url(${painted.suits[suit].art})`, borderColor: painted.suits[suit].color }} />
}

/** 투지 하나 */
export function FlameArt({ scale = 1 }: { scale?: 1 | 2 }) {
  const { painted, art } = useLook().theme
  if (!painted) return <Pixels pix={art.heatLarge} scale={scale} />
  return (
    <svg className="flame-art" viewBox="0 0 24 28" aria-hidden="true">
      <path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 3-6 4-10 2 2 3 3 3 5 2-3 3-7 2-12Z" />
      <path d="M12 14c2 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7Z" />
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

export function rankArt(theme: Theme, rank: Rank): Pix {
  return isFace(rank) ? theme.art.ranks[rank] : DIGITS[rank]
}
export const rankName = (text: Strings, rank: number) =>
  isFace(rank as Rank) ? text.ranks[rank as FaceRank] : String(rank)
export const cardName = (text: Strings, card: Card) => `${text.suits[card.suit].name} ${rankName(text, card.rank)}`

/** mark는 이긴 다섯 장을 두르는 색. unused는 아직 내 패가 아닌 숨긴 카드로, 바탕을 어둡게 한다. */
export function CardFace({ card, className = '', mark, unused = false }: { card: Card; className?: string; mark?: string | undefined; unused?: boolean }) {
  const { theme, text } = useLook()
  const { painted } = theme
  if (painted) {
    const { art, color } = painted.suits[card.suit]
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
        <span className="card-rear"><img src={painted.cardBack} alt="" /></span>
      </div>
    )
  }
  const { base, edge } = unused ? { base: theme.colors.disabled.base, edge: theme.colors.disabled.shade } : theme.colors.card
  return (
    <div
      className={`card ${mark ? 'marked' : ''} ${className}`}
      style={{ background: base, '--edge': edge, '--mark': mark } as CSSProperties}
      role="img"
      aria-label={unused ? `${text.battle.hiddenSlot}: ${cardName(text, card)}` : cardName(text, card)}
    >
      <Pixels pix={rankArt(theme, card.rank)} color={unused ? theme.colors.disabled.text : theme.colors.rank[card.suit]} />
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
  if (theme.painted) return null // 상대는 카드를 손에 들고 있다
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

/** 값이 바뀌기 바로 전의 값. 처음에는 지금 값과 같다. */
function useBefore(now: number): number {
  const [seen, setSeen] = useState({ now, before: now })
  if (seen.now === now) return seen.before
  setSeen({ now, before: seen.now })
  return seen.now
}

/** 체력 막대. 도트 단위로 채운다. 조금이라도 남아 있으면 한 칸은 켠다. 줄어든 만큼은 하얗게 깜빡이다 사라진다. */
export function HpBar({ now, max, dots, color }: { now: number; max: number; dots: number; color: string }) {
  const { theme } = useLook()
  const { empty, frame, gloss } = theme.colors.bar
  const before = useBefore(now)
  if (theme.painted) {
    return (
      <div className="hp-bar">
        <i className="lost" style={{ transform: `scaleX(${now / max})` }} />
        <i style={{ transform: `scaleX(${now / max})`, '--bar': color } as CSSProperties} />
      </div>
    )
  }
  const inner = dots - 2
  const filled = Math.ceil((now * inner) / max)
  const lost = Math.ceil((before * inner) / max)
  const line = (on: string) =>
    `f${Array.from({ length: inner }, (_, i) => (i >= filled || i % 3 === 2 ? 'e' : on)).join('')}f`
  const edge = 'f'.repeat(dots)
  const ghost = `.${Array.from({ length: inner }, (_, i) => (i >= filled && i < lost && i % 3 !== 2 ? 'g' : '.')).join('')}.`
  const none = '.'.repeat(dots)
  return (
    <div className="hp-bar">
      <Pixels pix={{ rows: [edge, line('g'), line('c'), line('c'), edge], colors: { f: frame, e: empty, g: gloss, c: color } }} />
      {lost > filled && <Pixels key={now} className="drain" pix={{ rows: [none, ghost, ghost, ghost, none], colors: { g: gloss } }} />}
    </div>
  )
}

/** 투지는 항상 9칸. */
export function HeatRow({ heat }: { heat: number }) {
  const { theme, text } = useLook()
  const { painted } = theme
  const { on, off } = theme.art.heat
  const { max } = CONFIG.heat
  const before = useBefore(heat)
  return (
    <div className="heat-row" role="img" aria-label={`${text.resources.heat} ${text.common.outOf(heat, max)}`}>
      {Array.from({ length: max }, (_, i) =>
        i < heat ? (
          <span key={i} className="flame lit" style={{ '--i': Math.max(0, i - before) } as CSSProperties}>
            {painted ? <FlameArt /> : <><Pixels pix={on[0]} /><Pixels pix={on[1]} /></>}
          </span>
        ) : (
          <span key={i} className="flame">
            {painted ? <FlameArt /> : <Pixels pix={off} />}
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

/** 상대의 모습. 그린 테마에서 stand를 주면 3D 무대에 세우고, 아니면 초상을 건다. */
export function Face({ who, mood, scale, down = false, stand }: { who: OpponentId; mood: Mood; scale?: 1 | 2; down?: boolean; stand?: Standing }) {
  const { theme } = useLook()
  if (theme.painted) {
    return stand ? <Stand who={who} {...stand} /> : <img className="portrait" src={theme.painted.portrait(who)} alt="" />
  }
  return <Pixels key={mood} scale={scale} pix={theme.art.opponents[who][mood]} className={`face ${mood} ${down ? 'down' : ''}`} />
}

export function Stripes() {
  const { theme } = useLook()
  if (theme.painted) return null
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
