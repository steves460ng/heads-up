import { useState, type ReactNode } from 'react'
import type { Action } from '../core/ai.ts'
import {
  canFold, catchPercent, changedCard, damageIfWin, isHeld, isSkillReady, otherSide, revealedBoard, skillOptions,
  type Battle, type SkillUse,
} from '../core/battle.ts'
import type { Card } from '../core/cards.ts'
import { CONFIG, isActive, STAGES, type ActiveSkillId } from '../core/config.ts'
import { handScore, scoreCategory, scoreTopRank } from '../core/hand.ts'
import { foldDamage } from '../core/rules.ts'
import type { Mood, Strings } from '../themes/types.ts'
import {
  Button, CardBack, cardName, CardFace, EmptySlot, EnergyRow, Face, HeatRow, HpBar, Pixels, rankArt, rankName,
} from './parts.tsx'
import { useLook } from './theme.tsx'

/** 행동을 고른 뒤의 연출 단계. 결과는 이미 정해져 저장되어 있다. */
export type Stage = 'choose' | 'think' | 'reveal'

interface Props {
  battle: Battle
  /** 몇 번째 상대인지. 0부터 */
  foeIndex: number
  stage: Stage
  onSkill: (use: SkillUse) => void
  onAct: (action: Action) => void
  onContinue: () => void
  onSettings: () => void
}

/** 표정은 상황만 보고 정한다. 패의 세기와 무관하다. */
function moodOf({ result }: Battle, stage: Stage): Mood {
  if (stage === 'think') return 'thinking'
  if (result?.kind === 'caught') return 'caught'
  if (result?.kind === 'showdown' && result.winner === 'player') return 'hit'
  if (result?.kind === 'fold' && result.loser === 'ai') return 'hit'
  return 'idle'
}

export function BattleScreen(props: Props) {
  const { theme, text } = useLook()
  const { battle: b, stage } = props
  const [picking, setPicking] = useState<ActiveSkillId | null>(null)
  const { colors } = theme
  const board = revealedBoard(b)
  const shown = b.result?.kind === 'showdown' || b.result?.kind === 'tie'
  const pickOptions = picking && isSkillReady(b, picking) ? picking : null

  let lower: ReactNode
  if (b.result) lower = <RoundResultPanel battle={b} onContinue={props.onContinue} />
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
    <main className="screen battle">
      <header className="top">
        <span>{text.opponents[b.opponent].name}</span>
        <span className="muted">{text.meet.count(props.foeIndex + 1, STAGES.length)}</span>
        <span className="muted">{text.battle.round(b.round)}</span>
        <button type="button" className="link" onClick={props.onSettings}>
          {text.common.settings}
        </button>
      </header>

      <section className="foe">
        <Face who={b.opponent} mood={moodOf(b, stage)} />
        <div className="foe-info">
          <p className="line">
            <span>{text.resources.hp}</span>
            <span data-testid="foe-hp">{text.common.outOf(b.hp.ai, b.maxHp.ai)}</span>
          </p>
          <HpBar now={b.hp.ai} max={b.maxHp.ai} dots={113} color={colors.bar.ai} />
          <div className="foe-row">
            <div className="foe-heat">
              <span style={{ color: colors.heat }}>{text.resources.heat}</span>
              <HeatRow heat={b.heat.ai} />
              <span className="foe-act" aria-live="polite">
                {stage === 'think' ? text.battle.foeThinking : foeActionText(b, text)}
              </span>
            </div>
            {b.hands.ai.map((card, i) => (shown ? <CardFace key={`up${i}`} card={card} className="deal" /> : <CardBack key={i} />))}
          </div>
        </div>
      </section>

      <section className="table" style={{ background: colors.table, borderColor: colors.tableEdge }}>
        {b.board.map((_, i) => {
          const card = board[i]
          return card ? (
            <CardFace key={`${b.round}-${i}`} card={card} className="deal" />
          ) : (
            <EmptySlot key={i} color={colors.tableEdge} />
          )
        })}
      </section>

      <MySide battle={b} />
      <div className="lower">{lower}</div>
    </main>
  )
}

function foeActionText(b: Battle, text: Strings): string {
  const action = b.lastActions?.ai
  if (!action) return ''
  if (action.type === 'fold') return text.battle.foeFolded
  return action.amount ? text.battle.foeBurned(action.amount) : text.battle.foeHeld
}

function MySide({ battle: b }: { battle: Battle }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const [first, second, added] = b.hands.player
  const third: Card | null = added ?? b.hidden
  const label = added ? text.battle.addedSlot : b.hidden ? text.battle.hiddenSlot : text.battle.noThirdSlot
  return (
    <section className="mine">
      <div className="mine-cards">
        <p className="line slots">
          <span>{text.battle.myHand}</span>
          <span style={{ color: added ? colors.muted : colors.accent }}>{label}</span>
        </p>
        <CardFace card={first!} />
        <CardFace card={second!} />
        {third ? (
          <div className="third" style={{ outlineColor: added ? 'transparent' : colors.accent }}>
            <CardFace card={third} />
          </div>
        ) : (
          <EmptySlot color={colors.panel.base} />
        )}
      </div>
      <div className="mine-info">
        <p className="line">
          <span>{text.resources.hp}</span>
          <span data-testid="my-hp">{text.common.outOf(b.hp.player, b.maxHp.player)}</span>
        </p>
        <HpBar now={b.hp.player} max={b.maxHp.player} dots={72} color={colors.bar.player} />
        <p className="line energy">
          <span>{text.resources.energy}</span>
          <EnergyRow energy={b.energy} />
        </p>
        <p className="line">
          <span style={{ color: colors.heat }}>{text.resources.heat}</span>
        </p>
        <HeatRow heat={b.heat.player} />
        <p className="autos">
          {b.skills.filter((s) => !isActive(s)).map((s) => (
            <span key={s} style={{ color: s === 'surviveOnce' && !b.canSurvive ? colors.bar.frame : colors.skills[s].base }}>
              {text.skills[s].name}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}

function Choices(props: Props & { onPick: (skill: ActiveSkillId) => void }) {
  const { theme, text } = useLook()
  const { battle: b, stage } = props
  const { colors } = theme
  const busy = stage !== 'choose'
  const score = handScore([...b.hands.player, ...revealedBoard(b)])
  const held = isHeld(b, 'player')
  const foldable = canFold(b)
  return (
    <>
      <p className="line hand-line">
        <span style={{ color: colors.accent }}>
          {text.battle.handName(text.hands[scoreCategory(score)], rankName(text, scoreTopRank(score)))}
        </span>
        <span>{text.battle.damageIfWin(damageIfWin(b, 'player'))}</span>
      </p>
      <div className="skills">
        {b.skills.filter(isActive).map((skill) => (
          <Button
            key={skill}
            surface={colors.skills[skill]}
            disabled={busy || !isSkillReady(b, skill)}
            onClick={() => props.onPick(skill)}
          >
            <span>{text.skills[skill].name}</span>
            <span>{b.usedSkill === skill ? text.battle.used : text.battle.cost(CONFIG.skills[skill].cost)}</span>
            <span>{skill === 'addCard' ? text.battle.catchChance(catchPercent(b)) : text.skills[skill].short}</span>
          </Button>
        ))}
      </div>
      <p className="line">{held ? text.battle.askBurnHeld : text.battle.askBurn}</p>
      <div className="burns">
        <Button surface={colors.panel} disabled={busy} onClick={() => props.onAct({ type: 'burn', amount: 0 })}>
          {text.battle.hold}
        </Button>
        {colors.burn.map((surface, i) => (
          <Button
            key={i}
            surface={surface}
            disabled={busy || held}
            label={`${text.resources.heat} ${text.battle.burn(i + 1)}`}
            onClick={() => props.onAct({ type: 'burn', amount: i + 1 })}
          >
            <span className="flames">
              {Array.from({ length: i + 1 }, (_, k) => (
                <Pixels key={k} pix={theme.art.heatLarge} />
              ))}
            </span>
            <span>{text.battle.burn(i + 1)}</span>
          </Button>
        ))}
      </div>
      <Button className="wide" surface={colors.fold} disabled={busy || !foldable} onClick={() => props.onAct({ type: 'fold' })}>
        <span>{text.battle.fold}</span>
        <span>{foldable ? text.battle.foldDetail(foldDamage(b.heat.ai)) : text.battle.foldLater}</span>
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
  const title = !options.length
    ? text.battle.noOption
    : skill === 'addCard'
      ? text.battle.confirmAdd(catchPercent(b))
      : skill === 'raiseRank'
        ? text.battle.chooseRank
        : text.battle.chooseSuit
  return (
    <>
      <p className="line picker-title">{title}</p>
      <div className={`options ${skill}`}>
        {options.map((use, i) => {
          if (use.skill === 'addCard') {
            return (
              <Button key={i} surface={theme.colors.skills.addCard} onClick={() => props.onUse(use)}>
                {text.battle.useIt}
              </Button>
            )
          }
          const from = b.hands.player[use.index]!
          const to = changedCard(b, use)!
          return (
            <Button
              key={i}
              surface={{ base: theme.colors.card.base, shade: theme.colors.card.edge, text: theme.colors.background }}
              label={`${cardName(text, from)} → ${cardName(text, to)}`}
              onClick={() => props.onUse(use)}
            >
              <span className="mini-card">
                <Pixels pix={rankArt(theme, to.rank)} color={theme.colors.rank[to.suit]} />
                <Pixels pix={theme.art.suits[to.suit]} />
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
  const half = (n: number) => Math.ceil(n / CONFIG.retreat.heatDivisor)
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
      const heat = b.heat[otherSide(r.loser)]
      return {
        title: mine ? t.youFolded : t.foeFolded,
        good: !mine,
        lines: [[t.foldBase, `${CONFIG.retreat.base}`], [mine ? t.foeHeatHalf : t.myHeatHalf, `+${half(heat)}`]],
        total: { label: mine ? t.youTake : t.foeTakes, damage: r.damage },
        note: r.survived ? survivedNote(text) : defeatNote(b, text),
      }
    }
    case 'showdown': {
      const won = r.winner === 'player'
      const hand = text.hands[scoreCategory(handScore([...b.hands[r.winner], ...b.board]))]
      const lines: Receipt['lines'] = [
        [t.power, `${r.parts.power}`],
        [won ? t.myHeat : t.foeHeat, `+${r.parts.winnerHeat}`],
        [won ? t.foeHeatHalf : t.myHeatHalf, `+${r.parts.loserHeatHalf}`],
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
        {r.lines.map(([label, value]) => (
          <p className="line" key={label}>
            <span>{label}</span>
            <span>{value}</span>
          </p>
        ))}
        {r.total && (
          <p className="line total" style={{ borderColor: colors.muted }}>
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
