/** 전투 화면. 결과가 나와도 체력, 마나, 투지의 자리는 움직이지 않는다. */
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Action } from '../../core/ai.ts'
import { getRevealedBoard, isSkillReady, type Battle, type Side, type SkillUse } from '../../core/battle.ts'
import { CONFIG, STAGES, type ActiveSkillId } from '../../core/config.ts'
import { Alarm, Beast, Brace, DownBanner, Eruption, Impact, SkillBanner, Toss } from '../effects.tsx'
import { CardFace, EmptySlot } from '../parts.tsx'
import type { Moment, Scene } from '../replay.ts'
import { useLook } from '../theme.tsx'
import { Choices } from './Choices.tsx'
import { getFoeBurn, useFoeEmber } from './foeEmber.ts'
import { FoeSide } from './FoeSide.tsx'
import { makeStanding } from './foeStanding.ts'
import { MySide } from './MySide.tsx'
import { RoundResultPanel, Versus } from './RoundEnd.tsx'
import { findMarkedCards, findWound } from './roundFacts.ts'
import { SkillPicker } from './SkillPicker.tsx'

interface Props {
  battle: Battle
  /** 몇 번째 상대인지. 0부터 */
  foeIndex: number
  moment: Moment
  scene?: Scene | null
  onSkill: (use: SkillUse) => void
  onAct: (action: Action) => void
  onContinue: () => void
  onSettings: () => void
}

/** 패를 공개해 견주는 중인지 */
const isShowdownMoment = (moment: Moment) => moment === 'flip' || moment === 'strike'

/** 위에서부터 상대, 테이블, 내 카드, 고를 것을 놓고 그 위에 연출을 겹친다 */
export function BattleScreen(props: Props) {
  const { battle, moment, scene = null } = props
  const { theme } = useLook()
  const { result } = battle
  const main = useSkippedEntrance(battle, moment)

  const winner = getShownWinner(battle, moment, scene)
  const hasShownHand = isShowdownMoment(moment) || result?.kind === 'showdown' || result?.kind === 'tie'
  const getMark = useCardMarks(battle, winner)
  const { foeBurn, standing } = useFoeEmber(battle, moment, makeStanding(battle, moment, scene))
  const isStriking = moment === 'strike' && winner
  return (
    <main
      ref={main}
      className="screen battle"
      style={{ '--foe': theme.painted.flame[battle.opponent] } as CSSProperties}
    >
      <Header battle={battle} foeIndex={props.foeIndex} onSettings={props.onSettings} />
      <FoeSide
        battle={battle}
        moment={moment}
        standing={standing}
        hasShownHand={hasShownHand}
        getMark={(index) => getMark('ai', index)}
      />
      <Table
        battle={battle}
        moment={moment}
        scene={scene}
        foeBurn={foeBurn}
        getMark={(index) => getMark('board', index)}
      />
      <MySide
        battle={battle}
        use={moment === 'skill' ? (scene?.use ?? null) : null}
        getMark={(index) => getMark('player', index)}
      />
      <div className="lower">
        <Lower {...props} winner={winner} />
      </div>
      {isStriking && <Beast winner={winner} suit={scene?.suit ?? null} isRising />}
      <RoundImpact battle={battle} />
    </main>
  )
}

/** 설정에 다녀오거나 이어 할 때는 이미 본 카드 돌리기와 피해 연출을 되풀이하지 않는다. */
function useSkippedEntrance(battle: Battle, moment: Moment) {
  const main = useRef<HTMLElement>(null)
  const { lastActions, opened, usedSkill, result } = battle
  const isFresh = battle.round === 1 && !lastActions && !opened && !usedSkill && !result
  useLayoutEffect(() => {
    if (isFresh || moment !== 'choose') return
    for (const animation of main.current!.getAnimations({ subtree: true })) animation.finish()
  }, []) // 화면이 처음 나올 때 한 번만
  return main
}

/** 지금 화면에 드러난 승자. 덮치는 장면에서는 결과가 아직 감춰져 있어 연출 정보에서 읽는다 */
function getShownWinner({ result }: Battle, moment: Moment, scene: Scene | null): Side | null {
  if (moment === 'strike') return scene?.winner ?? null
  return result?.kind === 'showdown' ? result.winner : null
}

/** 카드에 두를 테두리의 색. 평소에는 내 족보, 승부가 나면 이긴 쪽의 족보다. */
function useCardMarks(battle: Battle, winner: Side | null) {
  const { colors } = useLook().theme
  const markedSide = winner ?? 'player'
  const markedCards = findMarkedCards(battle, winner)
  const color = markedSide === 'player' ? colors.accent : colors.danger
  const boardSize = getRevealedBoard(battle).length
  return (place: 'board' | Side, index: number): string | undefined => {
    if (place !== 'board' && place !== markedSide) return undefined
    const position = place === 'board' ? index : boardSize + index
    return markedCards.includes(position) ? color : undefined
  }
}

/** 상대의 이름, 몇 번째 상대인지, 라운드, 설정 */
function Header({ battle, foeIndex, onSettings }: Pick<Props, 'battle' | 'foeIndex' | 'onSettings'>) {
  const { text } = useLook()
  return (
    <header className="top">
      <span>{text.opponents[battle.opponent].name}</span>
      <span className="muted">{text.meet.count(foeIndex + 1, STAGES.length)}</span>
      <span className="muted">{text.battle.round(battle.round)}</span>
      <button type="button" className="link" onClick={onSettings}>
        {text.common.settings}
      </button>
    </header>
  )
}

/** 내가 태운 투지가 솟는 장면이면 그 양. 참았으면 0, 아니면 null */
const getMyBurn = (moment: Moment, scene: Scene | null) =>
  (moment === 'think' || moment === 'mine') && scene ? scene.myBurn : null

/** 크게 맞거나 투지를 끝까지 태우면 테이블이 흔들린다 */
function getShakeClass(battle: Battle, moment: Moment, scene: Scene | null): string {
  const { maxBurn } = CONFIG.heat
  // 둘 다 끝까지 태우면 두 번 흔들리도록 상대 쪽은 다른 이름을 쓴다.
  if (getFoeBurn(battle, moment) === maxBurn) return 'rumble-foe'
  const isBigHit = (findWound(battle)?.damage ?? 0) >= CONFIG.bigHit
  return isBigHit || getMyBurn(moment, scene) === maxBurn ? 'rumble' : ''
}

/** 선공 동전이 도는 중인지. 내가 선공이면 동전이 날아가는 동안에도 고를 수 있다. */
function isTossing(battle: Battle, moment: Moment): boolean {
  if (moment === 'toss') return true
  const isRoundStart = battle.street === 0 && !battle.usedSkill && !battle.result
  return moment === 'choose' && battle.first === 'player' && isRoundStart
}

interface TableProps {
  battle: Battle
  moment: Moment
  scene: Scene | null
  foeBurn: number | null
  getMark: (index: number) => string | undefined
}
/** 가운데 카드와 그 위에 겹치는 연출 */
function Table({ battle, moment, scene, foeBurn, getMark }: TableProps) {
  const { colors } = useLook().theme
  const board = getRevealedBoard(battle)
  return (
    <section
      className={`table ${getShakeClass(battle, moment, scene)}`}
      style={{ background: colors.table, borderColor: colors.tableEdge }}
    >
      {battle.board.map((_, index) => {
        const card = board[index]
        if (!card) return <EmptySlot key={index} color={colors.tableEdge} />
        return <CardFace key={`${battle.round}-${index}`} card={card} className="deal" mark={getMark(index)} />
      })}
      <BurnEffect who="player" count={getMyBurn(moment, scene)} />
      <BurnEffect who="ai" count={foeBurn} />
      {moment === 'skill' && scene?.use && <SkillBanner skill={scene.use.skill} />}
      {isTossing(battle, moment) && <Toss key={`toss${battle.round}`} />}
      {findWound(battle)?.survived && <SkillBanner skill="surviveOnce" />}
      {battle.hp.ai === 0 && <DownBanner />}
    </section>
  )
}

/** 태웠으면 불꽃, 참았으면 빗장. null이면 아무것도 그리지 않는다 */
function BurnEffect({ who, count }: { who: Side; count: number | null }) {
  if (count === null) return null
  return count ? <Eruption who={who} count={count} /> : <Brace who={who} />
}

/** 아래쪽 칸. 견주는 중, 결과, 스킬 고르기, 행동 고르기 중 하나 */
function Lower(props: Props & { winner: Side | null }): ReactNode {
  const { battle, moment } = props
  const [pickedSkill, setPickedSkill] = useState<ActiveSkillId | null>(null)
  if (isShowdownMoment(moment)) return <Versus battle={battle} winner={props.winner} />
  if (battle.result) return <RoundResultPanel battle={battle} onContinue={props.onContinue} />
  if (!pickedSkill || !isSkillReady(battle, pickedSkill)) {
    return <Choices battle={battle} moment={moment} onAct={props.onAct} onPick={setPickedSkill} />
  }
  return (
    <SkillPicker
      battle={battle}
      skill={pickedSkill}
      onCancel={() => setPickedSkill(null)}
      onUse={(use) => {
        setPickedSkill(null)
        props.onSkill(use)
      }}
    />
  )
}

/** 라운드가 끝나며 다친 쪽에 겹치는 피해 숫자와, 들켰을 때의 느낌표 */
function RoundImpact({ battle }: { battle: Battle }) {
  const { result } = battle
  const wound = findWound(battle)
  return (
    <>
      {wound && (
        <Impact
          key={battle.round}
          loser={wound.loser}
          damage={wound.damage}
          isBig={wound.damage >= CONFIG.bigHit}
          beast={result?.kind === 'showdown' ? { suit: result.suit } : null}
        />
      )}
      {result?.kind === 'caught' && <Alarm />}
    </>
  )
}
