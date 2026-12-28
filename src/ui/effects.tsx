/**
 * 전투 연출. 모두 자리를 차지하지 않게 겹쳐 그리므로 상태창이 움직이지 않는다.
 * 평소에는 숨어 있고 움직이는 동안에만 보인다. 움직임을 줄인 기기에서는 나오지 않는다.
 */
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { getOtherSide, type Side } from '../core/battle.ts'
import type { Suit } from '../core/cards.ts'
import type { SkillId } from '../core/config.ts'
import { FlameArt, ItemArt } from './parts.tsx'
import { useLook } from './theme.tsx'

/** 처음 그려질 때의 값을 계속 쓴다. 도중에 class가 바뀌어 다른 카드까지 움직이는 것을 막는다. */
export function useFirstValue<T>(value: T): T {
  const [firstValue] = useState(value)
  return firstValue
}

/** 불태운 만큼 내 쪽은 아래에서, 상대 쪽은 인물 둘레에서 솟는다. */
export function Eruption({ who, count }: { who: Side; count: number }) {
  const { text } = useLook()
  return (
    <div className={`fx eruption ${who} size${count}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} style={{ '--order': index } as CSSProperties}>
          <FlameArt />
        </span>
      ))}
      <b>{text.battle.burn(count)}</b>
    </div>
  )
}

/** 참기. 양쪽에서 빗장이 닫힌다. 불꽃과 헷갈리지 않게 쇳빛이고, 부딪는 순간에만 투지의 색이 번쩍인다. */
export function Brace({ who }: { who: Side }) {
  const { text } = useLook()
  return (
    <div className={`fx brace ${who}`} aria-hidden="true">
      <u />
      <u />
      <s />
      <b>{text.battle.hold}</b>
    </div>
  )
}

/** 새 라운드의 선공 동전. 테이블 위에서 돌다가 선공인 쪽의 자리로 날아가 앉는다. */
export function Toss() {
  const { text } = useLook()
  const coin = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // 앉을 자리는 화면 모양마다 다르므로 그때 잰다.
    const element = coin.current!
    const seat = element.closest('main')!.querySelector('.seat .coin')!.getBoundingClientRect()
    const start = element.getBoundingClientRect()
    element.style.setProperty('--move-x', `${seat.left + seat.width / 2 - start.left - start.width / 2}px`)
    element.style.setProperty('--move-y', `${seat.top + seat.height / 2 - start.top - start.height / 2}px`)
    element.style.setProperty('--land-scale', `${seat.width / element.offsetWidth}`)
  }, [])
  return (
    <div ref={coin} className="fx toss" aria-hidden="true">
      <span className="coin">{text.battle.first}</span>
    </div>
  )
}

/** 타격. 터진 문양의 그림이, 문양의 힘이 없으면 투지가 덮친다. 솟는 장면과 할퀴는 장면으로 나뉜다. */
export function Beast({ winner, suit, isRising = false }: { winner: Side; suit: Suit | null; isRising?: boolean }) {
  const { painted } = useLook().theme
  return (
    <div className={`fx beast ${winner} ${isRising ? 'rising' : 'hitting'}`} aria-hidden="true">
      {suit ? (
        <img src={painted.suits[suit].art} alt="" />
      ) : (
        <span className="blaze">
          <FlameArt />
          <FlameArt />
          <FlameArt />
        </span>
      )}
      {!isRising && (
        <svg viewBox="0 0 300 300">
          <path d="M40 20Q150 120 210 290Q120 150 40 20ZM110 10Q220 110 262 262Q180 130 110 10ZM10 70Q100 170 140 296Q70 190 10 70Z" />
        </svg>
      )}
    </div>
  )
}

interface ImpactProps {
  loser: Side
  damage: number
  isBig: boolean
  /** 패를 공개해 이겼을 때 덮치는 그림. 다른 까닭으로 다쳤으면 숫자만 나온다 */
  beast?: { suit: Suit | null } | null
}
/** 덮치는 그림과 피해 숫자 */
export function Impact({ loser, damage, isBig, beast }: ImpactProps) {
  return (
    <>
      {beast && <Beast winner={getOtherSide(loser)} suit={beast.suit} />}
      <div className={`fx impact ${loser} ${isBig ? 'big-hit' : ''}`} aria-hidden="true">
        <span className="hurt">-{damage}</span>
      </div>
    </>
  )
}

/** 들킨 순간 상대 머리 위의 느낌표 */
export const Alarm = () => (
  <div className="fx alarm" aria-hidden="true">
    <b>!</b>
  </div>
)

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

/** 테이블을 가로지르는 띠 */
function Banner({ color, art, label }: { color: string; art: ReactNode; label: string }) {
  const { theme } = useLook()
  return (
    <div
      className="fx banner"
      style={{ background: theme.colors.background, borderColor: color, color }}
      aria-hidden="true"
    >
      {art}
      <span className="big">{label}</span>
    </div>
  )
}

/** 터지는 자리. 화면 너비에 대한 가로 위치(%)와 위에서의 거리 */
const BURST_SPOTS = [
  [15, 130],
  [86, 96],
  [20, 220],
  [82, 200],
  [10, 84],
  [90, 150],
  [17, 170],
] as const
/** 폭죽 하나에서 퍼지는 불티의 수 */
const SPARK_COUNT = 14
/** 불티가 멀리와 가까이로 번갈아 퍼지는 거리(px) */
const FAR_REACH = 78
const NEAR_REACH = 46

/** 런에 성공하면 글 뒤에서 터지는 폭죽. 세 번 되풀이하고 멈춘다. */
export function Fireworks() {
  const { colors } = useLook().theme
  const sparkColors = [colors.accent, colors.danger, colors.energy.on, colors.bar.player, colors.heat]
  return (
    <div className="fireworks" aria-hidden="true">
      {BURST_SPOTS.map(([left, top], order) => {
        const color = sparkColors[order % sparkColors.length]
        return (
          <div
            key={order}
            style={{ left: `${left}%`, top: `${top * 1.4}px`, color, '--order': order } as CSSProperties}
          >
            <Sparks />
          </div>
        )
      })}
    </div>
  )
}

/** 한자리에서 둥글게 퍼지는 불티 */
const Sparks = () =>
  Array.from({ length: SPARK_COUNT }, (_, index) => {
    const angle = `${(index * 360) / SPARK_COUNT}deg`
    const reach = `${index % 2 ? NEAR_REACH : FAR_REACH}px`
    return <i key={index} style={{ '--angle': angle, '--reach': reach } as CSSProperties} />
  })
