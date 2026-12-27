import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Action } from '../core/ai.ts'
import {
  canFold, catchPercent, changedCard, damageIfWin, healOnWin, isHeld, isSkillReady, maxBurn, otherSide, revealedBoard, seenCards, skillOptions,
  type Battle, type SkillUse,
} from '../core/battle.ts'
import type { Card, Suit } from '../core/cards.ts'
import { AUTO_SKILLS, CONFIG, isActive, STAGES, type ActiveSkillId, type AutoSkillId, type SkillId } from '../core/config.ts'
import { playMarks, playScore, scoreCategory, scoreTopRank } from '../core/hand.ts'
import { foldDamage } from '../core/rules.ts'
import type { Strings } from '../themes/types.ts'
import { Alarm, Brace, DownBanner, Eruption, Impact, SkillBanner, Beast, Toss, useFirst } from './effects.tsx'
import {
  Button, cardName, CardFace, EmptySlot, EnergyRow, Face, FlameArt, HeatRow, HpBar, ItemArt, rankName, SkillInfo, SuitArt, useSkillHold,
} from './parts.tsx'
import { foeAction, type Stage } from './replay.ts'
import type { Standing } from './stage.tsx'
import { useLook } from './theme.tsx'

/** 연출하는 동안 쓰는 정보. 상대가 아직 고르지 않은 것처럼 보일 때는 내가 고른 것만 쓴다. */
export interface Scene {
  use: SkillUse | null
  /** 내가 이번에 불태운 투지. 참았으면 0, 후퇴했으면 null */
  myBurn: number | null
  winner: 'player' | 'ai' | null
  /** 이긴 쪽에서 터진 문양 */
  suit?: Suit | null
}

interface Props {
  battle: Battle
  /** 몇 번째 상대인지. 0부터 */
  foeIndex: number
  stage: Stage
  scene?: Scene | null
  onSkill: (use: SkillUse) => void
  onAct: (action: Action) => void
  onContinue: () => void
  onSettings: () => void
}

/** 3D 인물의 몸짓. 패의 세기와 무관하게 이미 드러난 행동과 결과만 본다. */
function standOf(b: Battle, stage: Stage, scene: Scene | null): Standing {
  const { result } = b
  const act = foeAction(b)
  const foeBurn = act ? burnOf(act) : 0
  const common = { heat: b.heat.ai, beat: `${b.round}-${b.street}-${stage}-${result?.kind ?? ''}` }
  switch (stage) {
    case 'think':
      return { ...common, cue: 'think', burn: scene ? { by: 'me', n: scene.myBurn ?? 0 } : undefined }
    case 'mine':
      return { ...common, cue: 'idle', burn: { by: 'me', n: scene?.myBurn ?? 0 } }
    case 'toss':
      return { ...common, cue: 'idle' }
    case 'settle':
    case 'ponder':
      return { ...common, cue: 'think' }
    case 'reveal':
    case 'open':
      if (act?.type === 'fold') return { ...common, cue: 'fold', beat: `${b.round}-fold` }
      return { ...common, cue: foeBurn ? 'burn' : 'idle', burn: { by: 'foe', n: foeBurn } }
    case 'flip':
    case 'strike':
      return { ...common, cue: 'show', beat: `${b.round}-show` }
  }
  if (!result) return { ...common, cue: 'idle' }
  if (b.hp.ai === 0) return { ...common, cue: 'fall' }
  if (result.kind === 'caught') return { ...common, cue: 'notice' }
  if (result.kind === 'bothFold' || (result.kind === 'fold' && result.loser === 'ai')) return { ...common, cue: 'fold', beat: `${b.round}-fold` }
  if (result.kind === 'fold') return { ...common, cue: 'win' }
  if (result.kind === 'showdown') return { ...common, cue: result.winner === 'player' ? 'hit' : 'win' }
  return { ...common, cue: 'show', beat: `${b.round}-show` }
}

/** 상대의 남은 불꽃을 치우는 장면 */
const CLEARS_EMBER: readonly Stage[] = ['think', 'mine', 'skill', 'strike', 'toss', 'settle', 'ponder']

export function BattleScreen(props: Props) {
  const { theme, text } = useLook()
  const { battle: b, stage, scene = null } = props
  const [picking, setPicking] = useState<ActiveSkillId | null>(null)
  const { colors } = theme
  const main = useRef<HTMLElement>(null)
  const fresh = b.round === 1 && !b.lastActions && !b.opened && !b.usedSkill && !b.result
  useLayoutEffect(() => {
    // 설정에 다녀오거나 이어 할 때는 이미 본 카드 돌리기와 피해 연출을 되풀이하지 않는다.
    if (!fresh && stage === 'choose') main.current!.getAnimations({ subtree: true }).forEach((a) => a.finish())
  }, []) // 화면이 처음 나올 때 한 번만
  const board = revealedBoard(b)
  const showdown = stage === 'flip' || stage === 'strike'
  const shown = showdown || b.result?.kind === 'showdown' || b.result?.kind === 'tie'
  const winner = stage === 'strike' ? scene?.winner : b.result?.kind === 'showdown' ? b.result.winner : null
  /** 테두리를 두를 카드. 평소에는 내 족보, 승부가 나면 이긴 쪽의 족보다. */
  const marked = winner ?? 'player'
  const made = markedCards(b, winner ?? null)
  const markColor = marked === 'player' ? colors.accent : colors.danger
  const mark = (i: number) => (made.includes(i) ? markColor : undefined)
  const handMark = (who: 'player' | 'ai') => (i: number) => (marked === who ? mark(board.length + i) : undefined)
  const hurt = hurtOf(b)
  const foeAct = foeAction(b)
  // 투지는 저마다 행동할 때 솟는다.
  const burned = {
    player: (stage === 'think' || stage === 'mine') && scene ? scene.myBurn : null,
    ai: (stage === 'reveal' || stage === 'open') && foeAct?.type === 'burn' ? foeAct.amount : null,
  }
  // 상대의 불꽃(1.5초)과 참기 빗장(1.1초)은 버튼이 열린 뒤에도 마저 나오고, 내가 다음 행동을 하면 사라진다.
  const [ember, setEmber] = useState<{ count: number; round: number; stand: Standing } | null>(null)
  const standing = standOf(b, stage, scene)
  if (burned.ai !== null && !ember) setEmber({ count: burned.ai, round: b.round, stand: standing })
  if (ember && (CLEARS_EMBER.includes(stage) || ember.round !== b.round)) setEmber(null)
  // 빗장은 상대 카드를 가리므로 카드를 뒤집거나 결과가 나오면 바로 거둔다.
  const foeShown = burned.ai ?? (ember?.count === 0 && (showdown || b.result) ? null : ember?.count ?? null)
  const stand = ember?.count && stage === 'choose' && !b.result ? { ...ember.stand, heat: b.heat.ai } : standing
  const big = hurt !== null && hurt.damage >= CONFIG.bigHit
  // 둘 다 끝까지 태우면 두 번 흔들리도록 상대 쪽은 다른 이름을 쓴다.
  const shaking = burned.ai === CONFIG.heat.maxBurn ? 'rumble-foe' : big || burned.player === CONFIG.heat.maxBurn ? 'rumble' : ''
  const pickOptions = picking && isSkillReady(b, picking) ? picking : null

  // 내가 선공이면 동전이 날아가는 동안에도 고를 수 있다.
  const tossing = stage === 'toss' || (stage === 'choose' && b.first === 'player' && b.street === 0 && !b.usedSkill && !b.result)

  let lower: ReactNode
  if (showdown) lower = <Versus battle={b} winner={winner ?? null} />
  else if (b.result) lower = <RoundResultPanel battle={b} onContinue={props.onContinue} />
  else if (pickOptions) {
    lower = (
      <SkillPicker
        battle={b}
        skill={pickOptions}
        onCancel={() => setPicking(null)}
        onUse={(use) => {
          setPicking(null)
          props.onSkill(use)
        }}
      />
    )
  } else lower = <Choices {...props} onPick={setPicking} />

  return (
    <main ref={main} className="screen battle" style={{ '--foe': theme.painted.flame[b.opponent] } as CSSProperties}>
      <header className="top">
        <span>{text.opponents[b.opponent].name}</span>
        <span className="muted">{text.meet.count(props.foeIndex + 1, STAGES.length)}</span>
        <span className="muted">{text.battle.round(b.round)}</span>
        <button type="button" className="link" onClick={props.onSettings}>
          {text.common.settings}
        </button>
      </header>

      <section className="foe">
        <Face who={b.opponent} stand={stand} />
        <div className="foe-info">
          <p className="line">
            <Seat battle={b} who="ai" />
            <span>{text.resources.hp}</span>
            <span data-testid="foe-hp">{text.common.outOf(b.hp.ai, b.maxHp.ai)}</span>
          </p>
          <HpBar now={b.hp.ai} max={b.maxHp.ai} color={colors.bar.ai} />
          <div className="foe-row">
            <div className="foe-heat">
              <HeatRow heat={b.heat.ai} />
              <span className="foe-act" aria-live="polite">
                {stage === 'think' || stage === 'settle' || stage === 'ponder' ? text.battle.foeThinking : foeActionText(foeAct, text)}
              </span>
            </div>
            <div className="foe-cards">
            {b.hands.ai.map((card, i) => {
              const seen = i < seenCards(b).length
              return shown || seen
                ? <CardFace key={`up${i}`} card={card} className={seen ? 'morph' : `flip n${i}`} mark={shown ? handMark('ai')(i) : undefined} />
                : null // 상대는 카드를 손에 들고 있다
            })}
            </div>
          </div>
        </div>
      </section>

      <section className={`table ${shaking}`} style={{ background: colors.table, borderColor: colors.tableEdge }}>
        {b.board.map((_, i) => {
          const card = board[i]
          return card ? (
            <CardFace key={`${b.round}-${i}`} card={card} className="deal" mark={mark(i)} />
          ) : (
            <EmptySlot key={i} color={colors.tableEdge} />
          )
        })}
        {burned.player !== null && (burned.player ? <Eruption who="player" count={burned.player} /> : <Brace who="player" />)}
        {foeShown !== null && (foeShown ? <Eruption who="ai" count={foeShown} /> : <Brace who="ai" />)}
        {stage === 'skill' && scene?.use && <SkillBanner skill={scene.use.skill} />}
        {tossing && <Toss key={`toss${b.round}`} />}
        {hurt?.survived && <SkillBanner skill="surviveOnce" />}
        {b.hp.ai === 0 && <DownBanner />}
      </section>

      <MySide battle={b} use={stage === 'skill' ? scene?.use ?? null : null} mark={handMark('player')} />
      <div className="lower">{lower}</div>
      {stage === 'strike' && winner && <Beast winner={winner} suit={scene?.suit ?? null} rising />}
      {hurt && <Impact key={b.round} loser={hurt.loser} damage={hurt.damage} big={big} beast={b.result?.kind === 'showdown' ? { suit: b.result.suit } : null} />}
      {b.result?.kind === 'caught' && <Alarm />}
    </main>
  )
}

/** 공개된 가운데 카드, 손 순서로 센 위치. 같은 족보끼리 붙었으면 키커가 갈랐을 수 있어 다섯 장을 모두 짚는다. */
function markedCards(b: Battle, winner: 'player' | 'ai' | null): number[] {
  const board = revealedBoard(b)
  if (!winner) return playMarks(b.hands.player, board)
  const category = (who: 'player' | 'ai') => scoreCategory(playScore(b.hands[who], board))
  return playMarks(b.hands[winner], board, category('player') === category('ai'))
}

const burnOf = (action: Action) => (action.type === 'burn' ? action.amount : 0)

/** 이번 라운드에 누가 얼마나 다쳤는지 */
function hurtOf({ result: r }: Battle): { loser: 'player' | 'ai'; damage: number; survived: boolean } | null {
  if (!r || r.kind === 'tie' || r.kind === 'bothFold') return null
  const loser = r.kind === 'caught' ? 'player' : r.kind === 'fold' ? r.loser : otherSide(r.winner)
  return { loser, damage: r.damage, survived: r.survived }
}

/** 이번 라운드에 저절로 발동한 스킬 */
function firedOf({ result: r, skills }: Battle): AutoSkillId[] {
  if (!r || r.kind === 'tie' || r.kind === 'bothFold') return []
  const fired: AutoSkillId[] = r.survived ? ['surviveOnce'] : []
  if (r.kind === 'showdown' && r.parts.extra) fired.push('extraDamage')
  if (r.kind === 'showdown' && r.parts.blocked) fired.push('reduceDamage')
  if (r.kind === 'showdown' && r.winner === 'player' && skills.includes('healOnWin')) fired.push('healOnWin')
  if (r.kind === 'fold' && r.loser === 'ai' && skills.includes('foldBonus')) fired.push('foldBonus')
  return fired
}

/** 두 패를 견주어 보여 준다. 상대 족보는 카드가 다 뒤집힌 뒤에 나온다. */
function Versus({ battle: b, winner }: { battle: Battle; winner: 'player' | 'ai' | null }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const name = (who: 'player' | 'ai') => text.hands[scoreCategory(playScore(b.hands[who], b.board))]
  const color = (who: 'player' | 'ai') => (!winner ? colors.text : winner !== who ? colors.muted : who === 'player' ? colors.accent : colors.danger)
  return (
    <div className="versus">
      <p>{text.round.foeHand}</p>
      <p className="big late" style={{ color: color('ai') }}>{name('ai')}</p>
      <p>{text.battle.myHand}</p>
      <p className="big" style={{ color: color('player') }}>{name('player')}</p>
    </div>
  )
}

/** 선공 동전의 자리. 선공이 아니면 빈 자리만 남겨 체력 글자가 움직이지 않는다. */
function Seat({ battle: b, who }: { battle: Battle; who: 'player' | 'ai' }) {
  const { text } = useLook()
  return <span className="seat">{b.first === who && <em key={b.round} className="coin">{text.battle.first}</em>}</span>
}

function foeActionText(action: Action | null, text: Strings): string {
  if (!action) return ''
  if (action.type === 'fold') return text.battle.foeFolded
  return action.amount ? text.battle.foeBurned(action.amount) : text.battle.foeHeld
}

/** 새로 받은 카드는 놓이고, 스킬로 바뀐 카드는 뒤집히며 나타난다. */
function HandCard({ card, changed, target, mark, unused }: { card: Card; changed: boolean; target: boolean; mark?: string | undefined; unused: boolean }) {
  const enter = useFirst(changed ? 'morph' : 'deal')
  return <CardFace card={card} className={target ? 'target' : enter} mark={mark} unused={unused} />
}

function MySide({ battle: b, use, mark }: { battle: Battle; use: SkillUse | null; mark: (i: number) => string | undefined }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const [, , added] = b.hands.player
  const fired = firedOf(b)
  // 카드가 바뀌면 key도 바뀌어 새로 나타난다.
  const hand = (i: number, card: Card) => (
    <HandCard
      key={`${b.round}-${i}-${card.rank}${card.suit}`}
      card={card}
      changed={b.usedSkill !== null}
      target={use !== null && ('index' in use ? use.index === i : use.skill === 'addCard' && i === 2)}
      mark={mark(i)}
      unused={i === 2 && !added}
    />
  )
  const third: Card | null = added ?? b.hidden
  const label = added ? text.battle.addedSlot : b.hidden ? text.battle.hiddenSlot : text.battle.noThirdSlot
  return (
    <section className="mine">
      <div className="mine-cards">
        <p className="line slots">
          <span>{text.battle.myHand}</span>
          <span className="muted">{label}</span>
        </p>
        {hand(0, b.hands.player[0]!)}
        {hand(1, b.hands.player[1]!)}
        {third ? (
          <div className="third" style={{ outlineColor: added ? 'transparent' : colors.muted }}>
            {hand(2, third)}
          </div>
        ) : (
          <EmptySlot color={colors.panel.base} />
        )}
      </div>
      <div className="mine-info">
        <p className="line">
          <Seat battle={b} who="player" />
          <span>{text.resources.hp}</span>
          <span data-testid="my-hp">{text.common.outOf(b.hp.player, b.maxHp.player)}</span>
        </p>
        <HpBar now={b.hp.player} max={b.maxHp.player} color={colors.bar.player} />
        <div className="line energy">
          <span>{text.resources.energy}</span>
          <EnergyRow energy={b.energy} />
        </div>
        <HeatRow heat={b.heat.player} />
        <p className="autos">
          {/* 발동한 순간에만 보인다. 자리는 늘 차지한다. */}
          {AUTO_SKILLS.filter((s) => fired.includes(s)).map((s) => (
            <span key={s} className="fired" style={{ color: colors.skills[s].base }}>
              {text.skills[s].name}{s === 'healOnWin' && b.result?.kind === 'showdown' && ` +${healOnWin(b, 'player', b.result.damage)}`}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}

/** 버튼 칸에 놓을 스킬. 3개 제한이 없던 때의 저장에는 더 있을 수 있어 직접 쓰는 것부터 놓는다. */
function slotsOf(skills: readonly SkillId[]): (SkillId | undefined)[] {
  const { maxSkills } = CONFIG.run
  const list = skills.length > maxSkills ? [...skills].sort((a, b) => Number(isActive(b)) - Number(isActive(a))) : skills
  return Array.from({ length: maxSkills }, (_, i) => list[i])
}

/** 누구 차례이고 무엇에 답하는지 */
function askOf(b: Battle, stage: Stage, disrupted: boolean, text: Strings): string {
  const t = text.battle
  if (stage === 'toss' || stage === 'settle' || stage === 'ponder' || stage === 'open') return t.foeFirst
  if (disrupted) return t.askBurnHeld
  if (b.first !== 'ai') return t.askFirst
  return b.opened?.type === 'burn' && b.opened.amount ? t.askAnswer(b.opened.amount) : t.askAnswerHeld
}

function Choices(props: Props & { onPick: (skill: ActiveSkillId) => void }) {
  const { theme, text } = useLook()
  const { battle: b, stage } = props
  const { colors } = theme
  const busy = stage !== 'choose'
  const { held, bind } = useSkillHold()
  const score = playScore(b.hands.player, revealedBoard(b))
  const disrupted = isHeld(b, 'player')
  const foldable = canFold(b, 'player')
  const foldCost = foldDamage(b.heat.ai, b.street)
  const fatal = foldable && foldCost >= b.hp.player && !b.canSurvive
  const foldNote = fatal ? text.battle.foldDown : foldable ? text.battle.foldDetail(foldCost) : text.battle.foldHeld
  return (
    <>
      <p className="line hand-line">
        <span style={{ color: colors.accent }}>
          {text.battle.handName(text.hands[scoreCategory(score)], rankName(text, scoreTopRank(score)))}
        </span>
        <span>{text.battle.damageIfWin(damageIfWin(b, 'player'))}</span>
      </p>
      <div className="skills">
        {/* 가진 순서대로 한 칸씩. 자동 스킬도 칸을 차지하고, 남는 칸은 비워 둔다. */}
        {slotsOf(b.skills).map((skill, i) => {
          if (!skill) {
            return (
              <div key={i} className="empty muted" style={{ borderColor: colors.disabled.base }}>
                {text.common.emptySlot}
              </div>
            )
          }
          const { name, short } = text.skills[skill]
          const spent = skill === 'surviveOnce' && !b.canSurvive
          return (
            <div key={skill} className="hold" {...bind(skill)}>
              {isActive(skill) ? (
                <Button surface={colors.skills[skill]} disabled={busy || !isSkillReady(b, skill)} onClick={() => props.onPick(skill)}>
                  <ItemArt id={skill} />
                  <span>{name}</span>
                  <span>{b.usedSkill === skill ? text.battle.used : text.battle.cost(CONFIG.skills[skill].cost)}</span>
                  <span>{skill === 'addCard' ? text.battle.catchChance(catchPercent(b)) : short}</span>
                </Button>
              ) : (
                <div className={`auto ${spent ? 'muted' : ''} ${firedOf(b).includes(skill) ? 'fired' : ''}`} style={{ borderColor: colors.skills[skill].shade }}>
                  <ItemArt id={skill} />
                  <span style={{ color: spent ? undefined : colors.skills[skill].base }}>{name}</span>
                  <span>{spent ? text.battle.used : text.pick.auto}</span>
                  <span>{short}</span>
                </div>
              )}
            </div>
          )
        })}
        {held && (
          <div className="skill-tip" role="tooltip" style={{ background: colors.panel.base, borderColor: colors.skills[held].base }}>
            <SkillInfo skill={held} note={held === 'surviveOnce' && !b.canSurvive ? text.pick.spent : undefined} />
          </div>
        )}
      </div>
      <p className="line">{askOf(b, stage, disrupted, text)}</p>
      <div className="burns">
        <Button surface={colors.panel} disabled={busy} onClick={() => props.onAct({ type: 'burn', amount: 0 })}>
          {text.battle.hold}
        </Button>
        {colors.burn.map((surface, i) => (
          <Button
            key={i}
            surface={surface}
            disabled={busy || i + 1 > maxBurn(b, 'player')}
            label={`${text.resources.heat} ${text.battle.burn(i + 1)}`}
            onClick={() => props.onAct({ type: 'burn', amount: i + 1 })}
          >
            <span className="flames">
              {Array.from({ length: i + 1 }, (_, k) => (
                <FlameArt key={k} />
              ))}
            </span>
            <span>{text.battle.burn(i + 1)}</span>
          </Button>
        ))}
      </div>
      <Button className={`wide ${fatal ? 'fatal' : ''}`} surface={colors.fold} disabled={busy || !foldable} label={`${text.battle.fold}: ${foldNote}`} onClick={() => props.onAct({ type: 'fold' })}>
        <span>{text.battle.fold}</span>
        {/* 버튼이 좁아 잃을 체력만 적는다 */}
        <span>{fatal ? text.battle.foldDown : foldable && `${text.resources.hp} -${foldCost}`}</span>
      </Button>
    </>
  )
}

function SkillPicker(props: {
  battle: Battle
  skill: ActiveSkillId
  onUse: (use: SkillUse) => void
  onCancel: () => void
}) {
  const { theme, text } = useLook()
  const { battle: b, skill } = props
  const options = skillOptions(b, skill)
  const title = !options.length ? text.battle.noOption : {
    addCard: text.battle.confirmAdd(catchPercent(b)),
    raiseRank: text.battle.chooseRank,
    changeSuit: text.battle.chooseSuit,
    swapCard: text.battle.chooseSwap,
    peekCard: text.battle.confirmPeek,
  }[skill]
  return (
    <>
      <p className="line picker-title">{title}</p>
      <div className={`options ${skill}`}>
        {options.map((use, i) => {
          if (use.skill === 'addCard' || use.skill === 'peekCard') {
            return (
              <Button key={i} surface={theme.colors.primary} onClick={() => props.onUse(use)}>
                {text.battle.useIt}
              </Button>
            )
          }
          const from = b.hands.player[use.index]!
          // 새로 뽑을 카드는 모르므로 버릴 카드를 보여 준다.
          const to = use.skill === 'swapCard' ? from : changedCard(b, use)!
          return (
            <Button
              key={i}
              surface={{ base: theme.colors.card.base, shade: theme.colors.card.edge, text: theme.colors.background }}
              label={use.skill === 'swapCard' ? cardName(text, from) : `${cardName(text, from)} → ${cardName(text, to)}`}
              onClick={() => props.onUse(use)}
            >
              <span className="mini-card">
                <b>{rankName(text, to.rank)}</b>
                <SuitArt suit={to.suit} />
              </span>
            </Button>
          )
        })}
      </div>
      <Button className="wide" surface={theme.colors.panel} onClick={props.onCancel}>
        {text.common.cancel}
      </Button>
    </>
  )
}

interface Receipt {
  title: string
  good: boolean
  lines: [label: string, value: string][]
  total: { label: string; damage: number } | null
  note: string | null
}

/** 라운드 결과를 문구로 바꾼다. */
export function receiptOf(b: Battle, text: Strings): Receipt {
  const t = text.round
  const r = b.result!
  switch (r.kind) {
    case 'tie':
      return { title: t.tie, good: false, lines: [], total: null, note: t.noDamage }
    case 'bothFold':
      return { title: t.bothFolded, good: false, lines: [], total: null, note: t.noDamage }
    case 'caught':
      return {
        title: t.caught,
        good: false,
        lines: [[t.caughtBase, `${CONFIG.caught.damage}`], [t.foeHeat, `+${b.heat.ai}`]],
        total: { label: t.youTake, damage: r.damage },
        note: r.survived ? survivedNote(text) : text.meet.quote(text.opponents[b.opponent].caught),
      }
    case 'fold': {
      const mine = r.loser === 'player'
      const bonus = !mine && b.skills.includes('foldBonus') ? CONFIG.autoSkills.foldBonus.amount : 0
      const base = CONFIG.retreat.base[b.street]!
      // 투지 몫은 실제로 준 피해에서 거꾸로 구한다. 예전 규칙으로 저장한 결과도 합계와 맞는다.
      const lines: Receipt['lines'] = [
        [t.foldBase, `${base}`], [mine ? t.foeHeatFold : t.myHeatFold, `+${r.damage - base - bonus}`],
      ]
      if (bonus) lines.push([text.skills.foldBonus.name, `+${bonus}`])
      return {
        title: mine ? t.youFolded : t.foeFolded,
        good: !mine,
        lines,
        total: { label: mine ? t.youTake : t.foeTakes, damage: r.damage },
        note: r.survived ? survivedNote(text) : defeatNote(b, text),
      }
    }
    case 'showdown': {
      const won = r.winner === 'player'
      const hand = text.hands[scoreCategory(playScore(b.hands[r.winner], b.board))]
      const lines: Receipt['lines'] = [
        [t.power, `${r.parts.power}`],
        [won ? t.myHeat : t.foeHeat, `+${r.parts.winnerHeat}`],
        [won ? t.foeHeatLost : t.myHeatLost, `+${r.parts.loserHeat}`],
      ]
      if (r.parts.suitDamage) lines.push([t.suitPower(text.suits.damage.name), `+${r.parts.suitDamage}`])
      if (r.parts.extra) lines.push([text.skills.extraDamage.name, `+${r.parts.extra}`])
      if (r.parts.blocked) lines.push([text.skills.reduceDamage.name, `-${r.parts.blocked}`])
      return {
        title: won ? t.wonWith(hand) : t.lostTo(hand),
        good: won,
        lines,
        total: { label: won ? t.foeTakes : t.youTake, damage: r.damage },
        note: r.survived ? survivedNote(text) : defeatNote(b, text) ?? suitNote(r.suit, won, t),
      }
    }
  }
}

const survivedNote = (text: Strings) =>
  text.round.survived(text.skills.surviveOnce.name, CONFIG.autoSkills.surviveOnce.amount)

/** 상대가 쓰러지면 마지막 말을 남긴다. 다음 라운드가 없으니 문양 효과 대신 보여 준다. */
const defeatNote = (b: Battle, text: Strings) =>
  b.hp.ai === 0 ? text.meet.quote(text.opponents[b.opponent].defeat) : null

function suitNote(suit: Card['suit'] | null, won: boolean, t: Strings['round']): string | null {
  if (!suit || suit === 'damage') return null // 피해 문양은 계산 줄에 나온다.
  const e = CONFIG.suitEffect
  const amount = { resource: won ? e.playerEnergy : e.aiStartHeat, heal: e.heal, disrupt: 0 }[suit]
  return (won ? t.suitForYou : t.suitForFoe)[suit](amount)
}

function RoundResultPanel({ battle, onContinue }: { battle: Battle; onContinue: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const r = receiptOf(battle, text)
  const over = battle.hp.player === 0 || battle.hp.ai === 0
  return (
    <>
      <h2 className="round-title" role="status" style={{ color: r.good ? colors.accent : colors.text }}>
        {r.title}
      </h2>
      <div className="receipt" style={{ background: colors.panel.base }}>
        {r.lines.map(([label, value], i) => (
          <p className="line item" key={label} style={{ '--i': i } as CSSProperties}>
            <span>{label}</span>
            <span>{value}</span>
          </p>
        ))}
        {r.total && (
          <p className="line total item" style={{ borderColor: colors.muted, '--i': r.lines.length } as CSSProperties}>
            <span>{r.total.label}</span>
            <strong style={{ color: colors.danger }}>{r.total.damage}</strong>
          </p>
        )}
        {r.note && <p className="note">{r.note}</p>}
      </div>
      <Button className="wide" surface={colors.primary} onClick={onContinue}>
        {over ? text.round.finish : text.round.next}
      </Button>
    </>
  )
}
