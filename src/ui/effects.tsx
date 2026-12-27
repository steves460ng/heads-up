/**
 * 전투 연출. 모두 자리를 차지하지 않게 겹쳐 그리므로 상태창이 움직이지 않는다.
 * 평소에는 숨어 있고 움직이는 동안에만 보인다. 움직임을 줄인 기기에서는 나오지 않는다.
 */
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Suit } from '../core/cards.ts'
import type { SkillId } from '../core/config.ts'
import { FlameArt, ItemArt } from './parts.tsx'
import { useLook } from './theme.tsx'

type Who = 'player' | 'ai'

/** 처음 그려질 때의 값을 계속 쓴다. 도중에 class가 바뀌어 다른 카드까지 움직이는 것을 막는다. */
export const useFirst = <T,>(value: T): T => useState(value)[0]

/** 불태운 만큼 내 쪽은 아래에서, 상대 쪽은 인물 둘레에서 솟는다. */
export function Eruption({ who, count }: { who: Who; count: number }) {
  const { text } = useLook()
  return (
    <div className={`fx eruption ${who} size${count}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <span key={i} style={{ '--i': i } as CSSProperties}><FlameArt /></span>)}
      <b>{text.battle.burn(count)}</b>
    </div>
  )
}

/** 참기. 양쪽에서 빗장이 닫힌다. 불꽃과 헷갈리지 않게 쇳빛이고, 부딪는 순간에만 투지의 색이 번쩍인다. */
export function Brace({ who }: { who: Who }) {
  const { text } = useLook()
  return <div className={`fx brace ${who}`} aria-hidden="true"><u /><u /><s /><b>{text.battle.hold}</b></div>
}

/** 새 라운드의 선공 동전. 테이블 위에서 돌다가 선공인 쪽의 자리로 날아가 앉는다. */
export function Toss() {
  const { text } = useLook()
  const at = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // 앉을 자리는 화면 모양마다 다르므로 그때 잰다.
    const el = at.current!
    const seat = el.closest('main')!.querySelector('.seat .coin')!.getBoundingClientRect()
    const from = el.getBoundingClientRect()
    el.style.setProperty('--dx', `${seat.left + seat.width / 2 - from.left - from.width / 2}px`)
    el.style.setProperty('--dy', `${seat.top + seat.height / 2 - from.top - from.height / 2}px`)
    el.style.setProperty('--to', `${seat.width / el.offsetWidth}`)
  }, [])
  return <div ref={at} className="fx toss" aria-hidden="true"><span className="coin">{text.battle.first}</span></div>
}

/** 타격. 터진 문양의 그림이, 문양의 힘이 없으면 투지가 덮친다. 솟는 장면과 할퀴는 장면으로 나뉜다. */
export function Beast({ winner, suit, rising = false }: { winner: Who; suit: Suit | null; rising?: boolean }) {
  const { painted } = useLook().theme
  return (
    <div className={`fx beast ${winner} ${rising ? 'rising' : 'hitting'}`} aria-hidden="true">
      {suit ? <img src={painted.suits[suit].art} alt="" /> : <span className="blaze"><FlameArt /><FlameArt /><FlameArt /></span>}
      {!rising && <svg viewBox="0 0 300 300"><path d="M40 20Q150 120 210 290Q120 150 40 20ZM110 10Q220 110 262 262Q180 130 110 10ZM10 70Q100 170 140 296Q70 190 10 70Z" /></svg>}
    </div>
  )
}

/** 덮치는 그림과 피해 숫자 */
export function Impact({ loser, damage, big, beast }: { loser: Who; damage: number; big: boolean; beast?: { suit: Suit | null } | null }) {
  return (
    <>
      {beast && <Beast winner={loser === 'ai' ? 'player' : 'ai'} suit={beast.suit} />}
      <div className={`fx impact ${loser} ${big ? 'big-hit' : ''}`} aria-hidden="true"><span className="hurt">-{damage}</span></div>
    </>
  )
}

/** 들킨 순간 상대 머리 위의 느낌표 */
export const Alarm = () => <div className="fx alarm" aria-hidden="true"><b>!</b></div>

/** 스킬 이름과 그림이 테이블을 가로지르는 띠 */
export function SkillBanner({ skill }: { skill: SkillId }) {
  const { theme, text } = useLook()
  return <Banner color={theme.colors.skills[skill].base} art={<ItemArt id={skill} />} label={text.skills[skill].name} />
}

/** 상대가 쓰러진 순간의 띠 */
export function DownBanner() {
  const { theme, text } = useLook()
  return <Banner color={theme.colors.accent} art={<FlameArt />} label={text.round.foeDown} />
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

/** 터지는 자리. 화면 너비에 대한 가로 위치(%)와 위에서의 거리 */
const SHOTS = [[15, 130], [86, 96], [20, 220], [82, 200], [10, 84], [90, 150], [17, 170]] as const

/** 런에 성공하면 글 뒤에서 터지는 폭죽. 세 번 되풀이하고 멈춘다. */
export function Fireworks() {
  const { colors } = useLook().theme
  const paints = [colors.accent, colors.danger, colors.energy.on, colors.bar.player, colors.heat]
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
