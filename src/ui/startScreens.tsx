/** 전투 앞의 화면: 첫 화면, 새 런, 상대 소개, 처음 하는 사람을 위한 안내 */
import { CONFIG, getFoeHp, LEVELS, STAGES } from '../core/config.ts'
import { getCurrentFoe, getTopLevel, type ReviveLimits, type Run } from '../core/run.ts'
import type { Theme } from '../themes/types.ts'
import { Button, Choice, Face, SuitRow } from './parts.tsx'
import { useLook } from './theme.tsx'

/** 첫 화면. 하던 런이 있으면 이어 하기가 먼저 나온다 */
export function Intro(props: {
  hasRun: boolean
  revives: ReviveLimits
  revivesLeft: number | null
  onNew: () => void
  onResume: () => void
  onRecords: () => void
  onSettings: () => void
}) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { hasRun, revives } = props
  const lastFoe = STAGES.at(-1)!.pool[0]!
  return (
    <main className="screen intro">
      <h1>{text.title}</h1>
      <p className="muted">{text.tagline}</p>
      <Face who={lastFoe} standing={{ cue: 'idle' }} />
      <SuitRow />
      <p className="muted story">{text.intro.story}</p>
      <div className="menu">
        {hasRun && (
          <Button surface={colors.primary} onClick={props.onResume}>
            {text.intro.resume}
          </Button>
        )}
        <Button surface={hasRun ? colors.panel : colors.primary} onClick={props.onNew}>
          {text.intro.newRun}
        </Button>
        <div className="pair">
          <Button surface={colors.panel} onClick={props.onRecords}>
            {text.intro.records}
          </Button>
          <Button surface={colors.panel} onClick={props.onSettings}>
            {text.common.settings}
          </Button>
        </div>
        <p className="muted">
          {revives.perRun === 0 ? text.intro.noRevives : text.intro.revivesLeft(props.revivesLeft, revives.perDay)}
        </p>
      </div>
    </main>
  )
}

/** 새 런의 테마와 난이도. 난이도를 누르면 바로 시작한다. */
export function NewRun(props: {
  themes: readonly Theme[]
  cleared: number
  hasRun: boolean
  onTheme: (theme: Theme) => void
  onPick: (level: number) => void
  onBack: () => void
}) {
  const { theme, text, lang } = useLook()
  const { colors } = theme
  const findTheme = (id: string) => props.themes.find((candidate) => candidate.id === id)!
  return (
    <main className="screen levels">
      <Choice
        title={text.level.theme}
        values={props.themes.map(({ id }) => id)}
        chosen={theme.id}
        getName={(id) => findTheme(id).text[lang].name}
        onChoose={(id) => props.onTheme(findTheme(id))}
      />
      <h2>{text.level.choose}</h2>
      <div className="menu">
        {props.hasRun && <p style={{ color: colors.danger }}>{text.level.replaceRun}</p>}
        {LEVELS.map((_, index) => (
          <LevelButton key={index} level={index + 1} cleared={props.cleared} onPick={props.onPick} />
        ))}
        <Button surface={colors.panel} onClick={props.onBack}>
          {text.common.back}
        </Button>
      </div>
    </main>
  )
}

/** 난이도 하나. 아직 열리지 않았으면 여는 방법을 알려 준다 */
function LevelButton(props: { level: number; cleared: number; onPick: (level: number) => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { level, cleared } = props
  const isLocked = level > getTopLevel(cleared)
  return (
    <Button className="row" surface={colors.panel} disabled={isLocked} onClick={() => props.onPick(level)}>
      <span className="big" style={isLocked ? undefined : { color: colors.accent }}>
        {level}
      </span>
      <span className="row-text">
        <span className="row-head">
          <b>{text.level.names[level - 1]}</b>
          {level <= cleared && <span style={{ color: colors.bar.player }}>{text.level.cleared}</span>}
        </span>
        {isLocked ? (
          <span>{text.level.lockedBy(level - 1)}</span>
        ) : (
          <span className="muted">
            {text.level.foeHp(STAGES.map((_, stage) => getFoeHp(level, stage)))}
            <br />
            {text.level.hints[level - 1]}
          </span>
        )}
      </span>
    </Button>
  )
}

/** 전투 전에 상대를 소개한다. 성격은 얼굴과 문구로 짐작하게 하고 직접 알려 주지 않는다. */
export function Meet({ run, onFight }: { run: Run; onFight: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const who = getCurrentFoe(run)
  const foe = text.opponents[who]
  return (
    <main className="screen meet">
      <p className="muted">
        {text.level.label} {run.level} · {text.meet.count(run.stage + 1, STAGES.length)}
      </p>
      <Face who={who} standing={{ cue: 'idle', close: true }} />
      <h2>{foe.name}</h2>
      <p style={{ color: colors.accent }}>{foe.title}</p>
      <p>{foe.intro}</p>
      <p className="muted">{text.meet.quote(foe.greet)}</p>
      <div className="menu">
        <p style={{ color: colors.danger }}>
          {text.resources.hp} {getFoeHp(run.level, run.stage)}
        </p>
        <Button surface={colors.primary} onClick={onFight}>
          {text.meet.fight}
        </Button>
      </div>
    </main>
  )
}

/** 처음 하는 사람에게 첫 전투 전에 한 번만 보여 준다. */
export function FirstGuide({ onFight }: { onFight: () => void }) {
  const { theme, text } = useLook()
  const { howTo, howToLines, howToMore } = text.settings
  return (
    <main className="screen first-guide">
      <h2>{howTo}</h2>
      <ol className="receipt">
        {howToLines(CONFIG.heat.maxBurn).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <p className="muted">{howToMore}</p>
      <Button surface={theme.colors.primary} onClick={onFight}>
        {text.meet.fight}
      </Button>
    </main>
  )
}
