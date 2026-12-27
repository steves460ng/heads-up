/**
 * 전투 연출. 모두 자리를 차지하지 않게 겹쳐 그리므로 상태창이 움직이지 않는다.
 * 평소에는 숨어 있고 움직이는 동안에만 보인다. 움직임을 줄인 기기에서는 나오지 않는다.
 */
import { useState, type CSSProperties, type ReactNode } from 'react'
import type { Suit } from '../core/cards.ts'
import type { SkillId } from '../core/config.ts'
import type { Pix } from '../themes/types.ts'
import { FlameArt, ItemArt, Pixels } from './parts.tsx'
import { useLook } from './theme.tsx'

type Who = 'player' | 'ai'

/** 처음 그려질 때의 값을 계속 쓴다. 도중에 class가 바뀌어 다른 카드까지 움직이는 것을 막는다. */
export const useFirst = <T,>(value: T): T => useState(value)[0]

const order = (i: number) => ({ '--i': i }) as CSSProperties
const Flames = ({ count }: { count: number }) => {
  return Array.from({ length: count }, (_, i) => (
    <span key={i} style={order(i)}>
      <FlameArt scale={2} />
    </span>
  ))
}

/** 불태운 만큼 내 쪽은 아래에서, 상대 쪽은 위에서 솟는다. */
export function Eruption({ who, count }: { who: Who; count: number }) {
  const { theme, text } = useLook()
  return (
    <div className={`fx eruption ${who} size${count}`} aria-hidden="true">
      <Flames count={count} />
      {theme.painted && <b>{text.battle.burn(count)}</b>}
    </div>
  )
}

/** 이긴 쪽의 투지가 진 쪽으로 날아간다. */
export function Strike({ winner, heat, suit }: { winner: Who; heat: number; suit?: Suit | null }) {
  if (useLook().theme.painted) return <Beast winner={winner} suit={suit ?? null} rising />
  return <div className={`fx strike ${winner}`} aria-hidden="true"><Flames count={heat >= 7 ? 3 : heat >= 3 ? 2 : 1} /></div>
}

/** 그린 테마의 타격. 터진 문양의 짐승이, 문양의 힘이 없으면 투지가 덮친다. 솟는 장면과 할퀴는 장면으로 나뉜다. */
function Beast({ winner, suit, rising = false }: { winner: Who; suit: Suit | null; rising?: boolean }) {
  const { painted } = useLook().theme
  return (
    <div className={`fx beast ${winner} ${rising ? 'rising' : 'hitting'}`} aria-hidden="true">
      {suit ? <img src={painted!.suits[suit].art} alt="" /> : <span className="blaze"><FlameArt /><FlameArt /><FlameArt /></span>}
      {!rising && <svg viewBox="0 0 300 300"><path d="M40 20Q150 120 210 290Q120 150 40 20ZM110 10Q220 110 262 262Q180 130 110 10ZM10 70Q100 170 140 296Q70 190 10 70Z" /></svg>}
    </div>
  )
}

const BURST_ROWS = [
  '........o........', '..o.....o.....o..', '...oo..ooo..oo...', '...oyo.oyo.oyo...', '....oyyyyyyyo....', '....oywwwwwyo....', '..oooywwwwwyooo..',
  'oooyyywwwwwyyyooo', '..oooywwwwwyooo..', '....oywwwwwyo....', '....oyyyyyyyo....', '...oyo.oyo.oyo...', '...oo..ooo..oo...', '..o.....o.....o..', '........o........',
]

/** 맞은 자리의 불꽃과 피해 숫자 */
export function Impact({ loser, damage, big, beast }: { loser: Who; damage: number; big: boolean; beast?: { suit: Suit | null } | null }) {
  const { colors, painted } = useLook().theme
  if (painted) {
    return (
      <>
        {beast && <Beast winner={loser === 'ai' ? 'player' : 'ai'} suit={beast.suit} />}
        <div className={`fx impact ${loser} ${big ? 'big-hit' : ''}`} aria-hidden="true"><span className="hurt">-{damage}</span></div>
      </>
    )
  }
  const burst: Pix = { rows: BURST_ROWS, colors: { o: colors.danger, y: colors.skills.addCard.base, w: colors.text } }
  return (
    <div className={`fx impact ${loser} ${big ? 'big-hit' : ''}`} aria-hidden="true">
      <span className="burst"><Pixels pix={burst} scale={big ? 4 : 2} /></span>
      <span className="hurt" style={{ color: colors.text, '--ink': colors.background } as CSSProperties}>-{damage}</span>
    </div>
  )
}

const MARK: Pix = { rows: ['ooooo', 'orrro', 'orrro', 'orrro', 'orrro', 'orrro', 'ooroo', '.ooo.', 'orrro', 'orrro', 'ooooo'], colors: {} }

/** 들킨 순간 상대 머리 위의 느낌표 */
export function Alarm() {
  const { colors, painted } = useLook().theme
  if (painted) return <div className="fx alarm" aria-hidden="true"><b>!</b></div>
  return (
    <div className="fx alarm" aria-hidden="true">
      <Pixels pix={{ ...MARK, colors: { o: colors.background, r: colors.danger } }} scale={2} />
    </div>
  )
}

/** 스킬 이름과 그림이 테이블을 가로지르는 띠 */
export function SkillBanner({ skill }: { skill: SkillId }) {
  const { theme, text } = useLook()
  return <Banner color={theme.colors.skills[skill].base} art={theme.painted ? <ItemArt id={skill} /> : <Pixels pix={theme.art.skills[skill]} scale={2} />} label={text.skills[skill].name} />
}

/** 상대가 쓰러진 순간의 띠 */
export function DownBanner() {
  const { theme, text } = useLook()
  return <Banner color={theme.colors.accent} art={<FlameArt scale={2} />} label={text.round.foeDown} />
}

function Banner({ color, art, label }: { color: string; art: ReactNode; label: string }) {
  const { theme } = useLook()
  return (
    <div className="fx banner" style={{ background: theme.colors.background, borderColor: color, color }} aria-hidden="true">
      {art}
      <span className="big">{label}</span>
    </div>
  )
}

const SPARK_SIZE = 29
/** 가운데에서 퍼지는 불꽃 한 장면. 반지름마다 열두 갈래로 도트를 찍는다. */
function sparks(radii: readonly number[], drop = 0): Pix {
  const rows = Array.from({ length: SPARK_SIZE }, () => Array<string>(SPARK_SIZE).fill('.'))
  const mid = SPARK_SIZE >> 1
  radii.forEach((r, i) => {
    for (let k = 0; k < 12; k++) {
      const angle = (k * Math.PI) / 6
      const row = rows[mid + Math.round(Math.sin(angle) * r) + drop]
      if (row) row[mid + Math.round(Math.cos(angle) * r)] = i === radii.length - 1 ? 'w' : 'o'
    }
  })
  return { rows: rows.map((row) => row.join('')), colors: {} }
}
const SPARKS = [sparks([0, 1, 2]), sparks([2, 4, 5, 6]), sparks([5, 7, 9, 10]), sparks([9, 11, 13]), sparks([12], 2)]
const ROCKET: Pix = { rows: ['w', 'o', 'o'], colors: {} }
/** 터지는 자리. 화면 너비에 대한 가로 위치(%)와 위에서의 거리 */
const SHOTS = [[15, 130], [86, 96], [20, 220], [82, 200], [10, 84], [90, 150], [17, 170]] as const

/** 런에 성공하면 글 뒤에서 터지는 폭죽. 세 번 되풀이하고 멈춘다. */
export function Fireworks() {
  const { colors, painted } = useLook().theme
  const paints = [colors.accent, colors.danger, colors.energy.on, colors.bar.player, colors.heat]
  if (painted) {
    return (
      <div className="fireworks" aria-hidden="true">
        {SHOTS.map(([x, y], i) => (
          <div key={i} style={{ left: `${x}%`, top: `${y * 1.4}px`, color: paints[i % paints.length], '--k': i } as CSSProperties}>
            {Array.from({ length: 14 }, (_, k) => <i key={k} style={{ '--a': `${(k * 360) / 14}deg`, '--r': `${k % 2 ? 46 : 78}px` } as CSSProperties} />)}
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="fireworks" aria-hidden="true">
      {SHOTS.map(([x, y], i) => {
        const paint = { o: paints[i % paints.length]!, w: colors.text }
        return (
          <div key={i} style={{ left: `${x}%`, top: `calc(var(--u) * ${y})`, '--k': i } as CSSProperties}>
            <span className="rocket"><Pixels pix={{ ...ROCKET, colors: paint }} scale={2} /></span>
            {SPARKS.map((pix, f) => (
              <span key={f} className="spark" style={order(f)}><Pixels pix={{ ...pix, colors: paint }} scale={2} /></span>
            ))}
          </div>
        )
      })}
    </div>
  )
}
