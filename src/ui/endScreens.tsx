/** 전투나 런이 끝난 뒤의 화면: 부활, 결과, 기록 */
import type { ReactNode } from 'react'
import { ACTIVE_SKILLS, CONFIG, MAX_LEVEL, OPPONENTS, STAGES } from '../core/config.ts'
import type { Records } from '../core/records.ts'
import { getCurrentFoe, type Run } from '../core/run.ts'
import { Fireworks } from './effects.tsx'
import { Box, Button, Face, Fact } from './parts.tsx'
import { useLook } from './theme.tsx'

/** 쓰러졌을 때 부활할지 묻는다 */
export function Revive(props: {
  run: Run
  leftInRun: number | null
  leftToday: number | null
  isAllowed: boolean
  onYes: () => void
  onNo: () => void
}) {
  const { theme, text } = useLook()
  const { colors } = theme
  const foe = getCurrentFoe(props.run)
  return (
    <main className="screen revive">
      <h2 style={{ color: colors.danger }}>{text.revive.title}</h2>
      <Face who={foe} standing={{ cue: 'win' }} />
      <p className="muted">{text.meet.quote(text.opponents[foe].victory)}</p>
      <p>{text.revive.body(CONFIG.revive.hp)}</p>
      <p className="muted">{text.revive.left(props.leftInRun, props.leftToday)}</p>
      <div className="menu">
        <Button surface={colors.primary} disabled={!props.isAllowed} onClick={props.onYes}>
          {text.revive.yes}
        </Button>
        <Button surface={colors.panel} onClick={props.onNo}>
          {text.revive.no}
        </Button>
      </div>
    </main>
  )
}

/** 런의 결과. 이겼으면 다음 난이도를 권한다 */
export function Result(props: {
  run: Run
  records: Records
  onNext: () => void
  onAgain: () => void
  onHome: () => void
}) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { run } = props
  const { result } = text
  const foe = getCurrentFoe(run)
  const canGoUp = run.won && run.level < MAX_LEVEL
  return (
    <main className="screen result">
      {run.won && <Fireworks />}
      <h2 style={{ color: run.won ? colors.accent : colors.danger }}>{run.won ? result.won : result.lost}</h2>
      {run.won && <p>{run.level === MAX_LEVEL ? result.beatAll : result.beat(STAGES.length)}</p>}
      <Face who={foe} standing={{ cue: run.won ? 'fall' : 'win' }} />
      <p className="muted">{text.meet.quote(text.opponents[foe][run.won ? 'defeat' : 'victory'])}</p>
      <RunFacts run={run} records={props.records} />
      <div className="menu">
        {canGoUp && (
          <Button surface={colors.primary} onClick={props.onNext}>
            {result.next(run.level + 1)}
          </Button>
        )}
        <Button surface={canGoUp ? colors.panel : colors.primary} onClick={props.onAgain}>
          {result.again}
        </Button>
        <Button surface={colors.panel} onClick={props.onHome}>
          {result.home}
        </Button>
      </div>
    </main>
  )
}

/** 이번 런의 라운드와 스킬 횟수. 가장 적은 라운드 기록도 함께 보여 준다 */
function RunFacts({ run, records }: { run: Run; records: Records }) {
  const { theme, text } = useLook()
  const { result, level, skills } = text
  const { rounds, uses, caught } = run.stats
  const { fewestRounds } = records.levels[run.level - 1]!
  const isNewBest = run.won && rounds === fewestRounds
  const ownedSkills = ACTIVE_SKILLS.filter((skill) => run.skills.includes(skill))
  const totalUses = ACTIVE_SKILLS.reduce((total, skill) => total + uses[skill], 0)
  return (
    <div className="receipt" style={{ background: theme.colors.panel.base }}>
      <Fact label={level.label} value={`${run.level} ${level.names[run.level - 1]}`} />
      <Fact label={result.rounds} value={result.times(rounds)} />
      {fewestRounds !== null && (
        <Fact label={result.fewest} value={isNewBest ? result.newBest : result.times(fewestRounds)} isDim />
      )}
      <Fact label={result.skillUses} value={result.times(totalUses)} />
      {ownedSkills.map((skill) => (
        <Fact key={skill} label={`- ${skills[skill].name}`} value={result.times(uses[skill])} isDim />
      ))}
      <Fact label={result.caught} value={result.times(caught)} />
    </div>
  )
}

/** 지금까지의 기록 */
export function RecordsScreen({ records, onBack }: { records: Records; onBack: () => void }) {
  const { theme, text } = useLook()
  const { title, best, topDamage, topHand } = text.records
  return (
    <main className="screen settings records">
      <h2>{title}</h2>
      <LevelRecords records={records} />
      <Box title={best}>
        <Fact label={topDamage} value={records.topDamage ? `${records.topDamage}` : '-'} />
        <Fact label={topHand} value={records.topHand ? text.hands[records.topHand] : '-'} />
      </Box>
      <FoeRecords records={records} />
      <Button surface={theme.colors.primary} onClick={onBack}>
        {text.common.back}
      </Button>
    </main>
  )
}

/** 난이도마다 이긴 횟수와 가장 적은 라운드 */
function LevelRecords({ records }: { records: Records }): ReactNode {
  const { text } = useLook()
  const { levels, score, none, pureWins, fewestRounds } = text.records
  return (
    <Box title={levels}>
      {records.levels.map((record, index) => (
        <div key={index}>
          <Fact
            label={`${index + 1} ${text.level.names[index]}`}
            value={record.runs ? score(record.wins, record.runs) : none}
            isDim={!record.runs}
          />
          {record.fewestRounds !== null && (
            <Fact label={pureWins(record.pureWins)} value={fewestRounds(record.fewestRounds)} isDim />
          )}
        </div>
      ))}
    </Box>
  )
}

/** 상대마다의 전적. 아직 만나지 않은 상대는 이름을 감춘다 */
function FoeRecords({ records }: { records: Records }) {
  const { text } = useLook()
  const { foes, foeScore, unknownFoe } = text.records
  const metFoes = OPPONENTS.filter((who) => records.foes[who].won + records.foes[who].lost > 0)
  return (
    <Box title={foes(metFoes.length, OPPONENTS.length)}>
      {OPPONENTS.map((who) => {
        if (!metFoes.includes(who)) return <Fact key={who} label={unknownFoe} value="-" isDim />
        const { won, lost } = records.foes[who]
        return <Fact key={who} label={text.opponents[who].name} value={foeScore(won, lost)} />
      })}
    </Box>
  )
}
