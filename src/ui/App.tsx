import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { CONFIG } from '../core/config.ts'
import { canRevive, currentFoe, localDate, newDaily, revivesLeftInRun, revivesLeftToday, step, type Game, type GameAction, type Run } from '../core/run.ts'
import type { Battle, SkillUse } from '../core/battle.ts'
import { emptySave, loadSave, serialize, writeSave, type Lang, type SaveData, type Settings } from '../core/save.ts'
import type { Theme } from '../themes/types.ts'
import { BattleScreen, type Scene, type Stage } from './BattleScreen.tsx'
import { fitPixels } from './pixels.ts'
import { Exchange, Intro, Meet, NewRun, PickSkill, RecordsScreen, Result, Revive, SettingsScreen } from './screens.tsx'
import { play, wakeSound, type Cue } from './sound.ts'
import { StageHost } from './stage.tsx'
import { LookProvider } from './theme.tsx'

const storage = () => window.localStorage
const today = () => localDate(new Date())
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!

const browserLang = (): Lang => (navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en')
const gameOf = (data: SaveData): Game => ({
  run: data.run,
  daily: data.daily ?? newDaily(today()),
  cleared: data.cleared,
  records: data.records,
  revives: data.revives,
})

const SKIPPABLE: readonly Stage[] = ['skill', 'flip', 'strike']

/** 행동 뒤에 차례로 보여 줄 연출 */
function stagesOf(action: GameAction, result: string | undefined): Exclude<Stage, 'choose'>[] {
  if (action.type === 'useSkill') return ['skill']
  if (action.type !== 'act') return []
  if (result === 'showdown') return ['think', 'reveal', 'flip', 'strike']
  return result === 'tie' ? ['think', 'reveal', 'flip'] : ['think', 'reveal']
}

/** 이미 정해진 결과에서 연출에 필요한 것만 꺼낸다. */
const sceneOf = ({ lastActions, result }: Battle, use: SkillUse | null): Scene => ({
  use,
  myBurn: lastActions?.player.type === 'burn' ? lastActions.player.amount : 0,
  winner: result?.kind === 'showdown' ? result.winner : null,
  suit: result?.kind === 'showdown' ? result.suit : null,
})

/** 연출의 각 장면에서 나는 소리. 아직 화면에 나오지 않은 결과는 소리로도 알리지 않는다. */
function stageCue(stage: Stage, { myBurn }: Scene, { lastActions }: Battle): Cue {
  switch (stage) {
    case 'think':
      return { cue: 'burn', amount: myBurn }
    case 'reveal':
      return { cue: 'burn', amount: lastActions?.ai.type === 'burn' ? lastActions.ai.amount : 0 }
    case 'flip':
      return { cue: 'flip' }
    case 'strike':
      return { cue: 'strike' }
    default:
      return { cue: 'skill' }
  }
}

/** 행동이 끝나고 새 화면이 나왔을 때의 소리 */
function endCue(action: GameAction, run: Run): Cue | null {
  if (run.phase === 'result') return { cue: run.won ? 'victory' : 'defeat' }
  const { battle } = run
  switch (action.type) {
    case 'pickSkill':
      return { cue: 'skill' }
    case 'buy':
      return { cue: 'buy' }
    case 'revive':
    case 'rest':
      return { cue: 'revive' }
    case 'fight':
    case 'continue':
      return run.phase === 'battle' ? { cue: 'deal', count: 2 } : null
    case 'useSkill':
    case 'act': {
      const result = battle?.result
      if (!result) return action.type === 'act' ? { cue: 'deal', count: battle?.street === 1 ? 3 : 1 } : null
      if (result.kind === 'caught') return { cue: 'caught' }
      if (result.kind === 'tie' || result.kind === 'bothFold') return { cue: 'block' }
      const good = result.kind === 'fold' ? result.loser === 'ai' : result.winner === 'player'
      return { cue: 'hit', damage: result.damage, good, down: battle.hp.ai === 0 || battle.hp.player === 0 }
    }
    default:
      return null
  }
}

/** 기기에 파일로 남긴다. 어디에도 보내지 않는다. */
function download(data: SaveData) {
  const url = URL.createObjectURL(new Blob([serialize(data)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `heads-up-${today()}.json`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function App({ themes }: { themes: readonly [Theme, ...Theme[]] }) {
  const [data, setData] = useState(() => loadSave(storage))
  /** 연출이 끝날 때까지 보여 줄 행동 전 상태 */
  const [before, setBefore] = useState<Game | null>(null)
  const [stage, setStage] = useState<Stage>('choose')
  /** 지금 연출하는 스킬 */
  const [use, setUse] = useState<SkillUse | null>(null)
  const [atHome, setAtHome] = useState(true)
  /** 새 런의 테마와 난이도를 고르는 중. 값은 미리 보는 테마 */
  const [picking, setPicking] = useState<Theme | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [recordsOpen, setRecordsOpen] = useState(false)
  // 같은 순간에 두 번 눌러도 항상 최신 상태에서 계산한다.
  const latest = useRef(data)
  const timers = useRef<number[]>([])
  /** 연출이 끝날 때 낼 소리 */
  const ending = useRef<Cue | null>(null)
  const unit = usePixelUnit()

  const lang = data.settings.lang ?? browserLang()
  const saved = themes.find(({ id }) => id === data.settings.theme) ?? themes[0]
  const theme = picking ?? saved
  const text = theme.text[lang]
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = text.title
  }, [lang, text])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    // 중괄호가 필요하다. 요즘 브라우저의 scrollTo는 Promise를 돌려주어 React가 정리 함수로 오해한다.
    window.scrollTo(0, 0)
  }, [atHome, picking === null, settingsOpen, recordsOpen, data.run?.phase])

  const store = (next: SaveData) => {
    latest.current = next
    writeSave(storage, next)
    setData(next)
  }

  const say = (cue: Cue | null) => {
    const { sound, speed } = latest.current.settings
    if (sound && cue) play(cue, CONFIG.speeds[speed].pace)
  }

  const clearStage = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setBefore(null)
    setUse(null)
    setStage('choose')
  }

  const endStage = () => {
    clearStage()
    say(ending.current)
  }

  const send = (action: GameAction) => {
    if (timers.current.length) return // 연출 중
    const game = gameOf(latest.current)
    const next = step(game, action, today())
    if (next === game) return
    // 결과를 먼저 저장하고 나서 연출한다. 중간에 새로고침해도 결과는 그대로다.
    store({ ...latest.current, ...next })
    const stages = stagesOf(action, next.run?.battle?.result?.kind)
    const end = endCue(action, next.run!)
    if (!stages.length) return say(end)
    ending.current = end
    const scene = sceneOf(next.run!.battle!, null)
    const show = (now: Stage) => {
      setStage(now)
      say(stageCue(now, scene, next.run!.battle!))
    }
    const speed = CONFIG.speeds[latest.current.settings.speed]
    setBefore(game)
    setUse(action.type === 'useSkill' ? action.use : null)
    show(stages[0]!)
    let at = 0
    timers.current = stages.map((now, i) => {
      at += speed[now]
      const following = stages[i + 1]
      return window.setTimeout(() => (following ? show(following) : endStage()), at)
    })
  }

  const changeSettings = (settings: Settings) => store({ ...latest.current, settings })
  const startRun = (level: number) => {
    // 테마는 런을 시작할 때만 바뀐다.
    if (picking) changeSettings({ ...latest.current.settings, theme: picking.id })
    send({ type: 'newRun', seed: newSeed(), level })
    setPicking(null)
    setAtHome(false)
  }
  const goHome = () => {
    clearStage()
    setSettingsOpen(false)
    setRecordsOpen(false)
    setPicking(null)
    setAtHome(true)
  }

  const game = gameOf(data)
  const { run, cleared, revives } = game
  const hasRun = run !== null && run.phase !== 'result'
  const left = revivesLeftToday(game, today())

  const screen = () => {
    if (settingsOpen) {
      return (
        <SettingsScreen
          settings={data.settings}
          lang={lang}
          inRun={!atHome}
          onChange={changeSettings}
          revives={revives}
          onRevives={(revives) => store({ ...latest.current, revives })}
          onReset={() => {
            store(emptySave())
            goHome()
          }}
          onExport={() => download(latest.current)}
          onImport={(data) => {
            store(data)
            goHome()
          }}
          onBack={() => setSettingsOpen(false)}
          onHome={goHome}
        />
      )
    }
    if (recordsOpen) return <RecordsScreen records={data.records} onBack={() => setRecordsOpen(false)} />
    if (picking) {
      return (
        <NewRun
          themes={themes}
          cleared={cleared}
          hasRun={hasRun}
          onTheme={setPicking}
          onPick={startRun}
          onBack={() => {
            // 하던 런이 있으면 그 런의 테마를 그대로 둔다.
            if (!hasRun) changeSettings({ ...latest.current.settings, theme: picking.id })
            goHome()
          }}
        />
      )
    }
    if (atHome || !run) {
      return (
        <Intro
          hasRun={hasRun}
          revives={revives}
          revivesLeft={left}
          onNew={() => setPicking(saved)}
          onResume={() => setAtHome(false)}
          onRecords={() => setRecordsOpen(true)}
          onSettings={() => setSettingsOpen(true)}
        />
      )
    }
    switch (run.phase) {
      case 'pickSkill':
        return <PickSkill run={run} onPick={(skill, drop) => send({ type: 'pickSkill', skill, drop })} onRest={() => send({ type: 'rest' })} />
      case 'exchange':
        return (
          <Exchange run={run} onBuy={(item, drop) => send({ type: 'buy', item, drop })} onLeave={() => send({ type: 'leaveExchange' })} />
        )
      case 'meet':
        return <Meet run={run} onFight={() => send({ type: 'fight' })} />
      case 'revive':
        return (
          <Revive
            run={run}
            leftInRun={revivesLeftInRun(run, revives)}
            leftToday={left}
            allowed={canRevive(run, game, today())}
            onYes={() => send({ type: 'revive' })}
            onNo={() => send({ type: 'giveUp' })}
          />
        )
      case 'result':
        return <Result run={run} records={data.records} onNext={() => startRun(run.level + 1)} onAgain={() => startRun(run.level)} onHome={goHome} />
      case 'battle': {
        const now = run.battle!
        const old = before?.run?.battle
        // 상대가 고르는 동안에는 내 투지만, 그 뒤에는 두 사람의 투지와 행동을 새 값으로 바꾼다. 체력과 결과는 아직 감춘다.
        const shown = !old || stage === 'choose' ? now
          : stage === 'skill' ? old
          : stage === 'think' ? { ...old, heat: { ...old.heat, player: now.heat.player } }
          : { ...old, heat: now.heat, lastActions: now.lastActions }
        return (
          <BattleScreen
            battle={shown}
            foeIndex={run.stage}
            stage={stage}
            scene={old ? sceneOf(now, use) : null}
            onSkill={(use) => send({ type: 'useSkill', use })}
            onAct={(action) => send({ type: 'act', action })}
            onContinue={() => send({ type: 'continue' })}
            onSettings={() => setSettingsOpen(true)}
          />
        )
      }
    }
  }

  const { colors } = theme
  const style = {
    '--u': `${unit.size}px`,
    '--muted': colors.muted,
    '--focus': colors.text,
    '--mark-ink': colors.background,
    '--pace': CONFIG.speeds[data.settings.speed].pace,
    marginLeft: theme.painted ? undefined : `${unit.left}px`,
    color: colors.text,
    ...theme.painted?.skin,
  } as CSSProperties
  return (
    <LookProvider theme={theme} lang={lang}>
      {/* 스킬과 카드 공개는 아무 데나 눌러 건너뛴다. 상대의 행동은 놓치지 않게 끝까지 보여 준다. */}
      <div className={`app ${theme.painted ? 'painted' : 'dots'}`} style={style} onPointerDown={wakeSound} onClickCapture={wakeSound} onClick={() => SKIPPABLE.includes(stage) && endStage()}>
        <StageHost pace={CONFIG.speeds[data.settings.speed].pace} next={hasRun ? currentFoe(run) : null}>{screen()}</StageHost>
      </div>
    </LookProvider>
  )
}

const measure = () =>
  fitPixels(document.documentElement.clientWidth, window.innerHeight, window.devicePixelRatio || 1)

function usePixelUnit() {
  const [unit, setUnit] = useState(measure)
  useLayoutEffect(() => {
    const update = () => setUnit((old) => {
      const next = measure()
      return next.size === old.size && next.left === old.left ? old : next
    })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return unit
}
