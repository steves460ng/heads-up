import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { CONFIG } from '../core/config.ts'
import { canRevive, currentFoe, localDate, newDaily, revivesLeftInRun, revivesLeftToday, step, type Game, type GameAction, type Run } from '../core/run.ts'
import type { Battle, SkillUse } from '../core/battle.ts'
import { emptySave, isNewer, loadSave, parseSave, rawSave, serialize, setAside, writeSave, type SaveData, type Settings } from '../core/save.ts'
import type { Theme } from '../themes/types.ts'
import { useBack } from './back.ts'
import { BattleScreen, type Scene } from './BattleScreen.tsx'
import { browserLang, storage } from './device.ts'
import { exportSave, protectSave } from './files.ts'
import { shownBattle, stagesOf, type Stage } from './replay.ts'
import { Exchange, FirstGuide, Intro, Meet, NewRun, PickSkill, RecordsScreen, Result, Revive, SettingsScreen } from './screens.tsx'
import { closeInstall, install, useInstall } from './install.ts'
import { play, wakeSound, type Cue } from './sound.ts'
import { StageHost } from './stage.tsx'
import { InstallOffer, NewerSave, SaveFailed, UpdateReady } from './system.tsx'
import { strayTaps } from './taps.ts'
import { LookProvider } from './theme.tsx'
import { applyUpdate, useUpdateReady } from './updates.ts'

const today = () => localDate(new Date())
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!

const gameOf = (data: SaveData): Game => ({
  run: data.run,
  daily: data.daily ?? newDaily(today()),
  cleared: data.cleared,
  records: data.records,
  revives: data.revives,
})

/** 연출이 끝나고 이 시간(ms) 동안은 결과를 넘기지 않는다. 연출을 건너뛰려던 누름이 결과를 닫지 않게 한다. */
const REST = 350
const SKIPPABLE: readonly Stage[] = ['skill', 'flip', 'strike']

/** 이미 정해진 결과에서 연출에 필요한 것만 꺼낸다. */
const sceneOf = ({ lastActions, result }: Battle, use: SkillUse | null): Scene => ({
  use,
  myBurn: lastActions?.player.type === 'burn' ? lastActions.player.amount : null,
  winner: result?.kind === 'showdown' ? result.winner : null,
  suit: result?.kind === 'showdown' ? result.suit : null,
})

const dealCue = (street: number): Cue => ({ cue: 'deal', count: [2, 3][street] ?? 1 })

/** 연출의 각 장면에서 나는 소리. 아직 화면에 나오지 않은 결과는 소리로도 알리지 않는다. */
function stageCue(stage: Stage, { myBurn }: Scene, { lastActions, opened, street }: Battle): Cue | null {
  switch (stage) {
    case 'toss':
      return { cue: 'toss' }
    case 'ponder':
      return dealCue(street)
    case 'open':
      return { cue: 'burn', amount: opened?.type === 'burn' ? opened.amount : 0 }
    case 'mine':
    case 'think':
      return { cue: 'burn', amount: myBurn ?? 0 }
    case 'reveal':
      return { cue: 'burn', amount: lastActions?.ai.type === 'burn' ? lastActions.ai.amount : 0 }
    case 'flip':
      return { cue: 'flip' }
    case 'strike':
      return { cue: 'strike' }
    case 'skill':
      return { cue: 'skill' }
    default:
      return null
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
    case 'rest':
      return { cue: 'revive' }
    case 'revive':
      return battle?.opened ? null : { cue: 'revive' }
    case 'fight':
    case 'continue':
    case 'useSkill':
    case 'act': {
      if (run.phase !== 'battle' || !battle) return null
      const { result } = battle
      // 선공인 상대가 이미 행동했으면 카드 소리는 그때 났다.
      if (!result) return action.type === 'useSkill' || battle.opened ? null : battle.street ? dealCue(battle.street) : { cue: 'toss' }
      if (result.kind === 'caught') return { cue: 'caught' }
      if (result.kind === 'tie' || result.kind === 'bothFold') return { cue: 'block' }
      const good = result.kind === 'fold' ? result.loser === 'ai' : result.winner === 'player'
      return { cue: 'hit', damage: result.damage, good, down: battle.hp.ai === 0 || battle.hp.player === 0 }
    }
    default:
      return null
  }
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
  /** 첫 전투 전에 싸우는 법을 보여 주는 중 */
  const [teaching, setTeaching] = useState(false)
  /** 더 새 버전의 저장을 만나 멈춘 상태 */
  const [newer, setNewer] = useState(() => isNewer(rawSave(storage)))
  /** 저장하지 못했다. closed는 알림을 닫은 것이고, 다시 저장되면 null */
  const [saveFailed, setSaveFailed] = useState<'open' | 'closed' | null>(null)
  const updateReady = useUpdateReady()
  const installWay = useInstall()
  // 같은 순간에 두 번 눌러도 항상 최신 상태에서 계산한다.
  const latest = useRef(data)
  /** 이 탭이 마지막으로 읽거나 쓴 저장. 지금 저장과 다르면 다른 탭이 진행한 것이다. */
  const [seen] = useState(() => ({ raw: rawSave(storage) }))
  const timers = useRef<number[]>([])
  /** 연출이 끝날 때 낼 소리 */
  const ending = useRef<Cue | null>(null)
  /** 연출이 마지막으로 끝난 시각 */
  const endedAt = useRef(-Infinity)
  const [isStray] = useState(strayTaps)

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
  }, [atHome, picking === null, settingsOpen, recordsOpen, teaching, data.run?.phase])

  const store = (next: SaveData) => {
    latest.current = next
    const wrote = writeSave(storage, next)
    if (wrote === 'newer') {
      clearStage()
      setNewer(true)
    }
    setSaveFailed((was) => (wrote === 'failed' ? (was ?? 'open') : null))
    seen.raw = rawSave(storage)
    setData(next)
    return wrote !== 'newer'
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

  /** 다른 탭에서 진행했으면 그 저장을 이어받는다. 옛 상태로 덮어써 진행을 되돌리지 않게 한다. */
  const catchUp = (): boolean => {
    const raw = rawSave(storage)
    if (raw === null || raw === seen.raw) return false
    seen.raw = raw
    // 버전이 섞인 탭이다. 빈 저장으로 읽어 덮어쓰지 않는다.
    setNewer(isNewer(raw))
    latest.current = parseSave(raw)
    clearStage()
    setTeaching(false)
    setData(latest.current)
    return true
  }
  const catchUpNow = useRef(catchUp)
  catchUpNow.current = catchUp
  useEffect(() => {
    // 뒤에 있던 탭은 알림을 놓칠 수 있어 다시 보일 때도 살핀다.
    const check = () => void catchUpNow.current()
    window.addEventListener('storage', check)
    window.addEventListener('pageshow', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.removeEventListener('storage', check)
      window.removeEventListener('pageshow', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  const endStage = () => {
    clearStage()
    endedAt.current = performance.now()
    say(ending.current)
  }

  const send = (action: GameAction) => {
    if (timers.current.length) return // 연출 중
    if (action.type === 'continue' && performance.now() - endedAt.current < REST) return
    const game = gameOf(latest.current)
    const next = step(game, action, today())
    if (next === game) return
    // 결과를 먼저 저장하고 나서 연출한다. 중간에 새로고침해도 결과는 그대로다.
    if (!store({ ...latest.current, ...next })) return
    const fought = next.run?.phase === 'battle' ? next.run.battle : null
    const stages = stagesOf(action, game.run?.battle ?? null, fought)
    const end = endCue(action, next.run!)
    if (!stages.length) {
      if (action.type === 'act') endedAt.current = performance.now()
      return say(end)
    }
    ending.current = end
    const scene = sceneOf(fought!, null)
    const show = (now: Stage) => {
      setStage(now)
      say(action.type === 'revive' && now === 'toss' ? { cue: 'revive' } : stageCue(now, scene, fought!))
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
    void protectSave()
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
    setTeaching(false)
    setAtHome(true)
  }

  const closePicking = () => {
    // 하던 런이 있으면 그 런의 테마를 그대로 둔다.
    if (picking && !hasRun) changeSettings({ ...latest.current.settings, theme: picking.id })
    goHome()
  }

  const game = gameOf(data)
  const { run, cleared, revives } = game
  const hasRun = run !== null && run.phase !== 'result'
  const left = revivesLeftToday(game, today())

  // 첫 화면 0, 거기서 연 화면과 런 1, 런에서 연 설정 2
  const under = recordsOpen || picking !== null || (!atHome && run !== null) ? 1 : 0
  const depth = under + Number(settingsOpen)
  useBack(newer ? 0 : depth, (to) => {
    if (to >= under) setSettingsOpen(false)
    else closePicking()
  })

  const screen = () => {
    if (newer) {
      return (
        <NewerSave
          onUpdate={() => void applyUpdate()}
          onExport={() => exportSave(rawSave(storage) ?? '')}
          onStartOver={() => {
            if (!setAside(storage)) return
            setNewer(false)
            store(emptySave())
            goHome()
          }}
        />
      )
    }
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
          onExport={() => exportSave(serialize(latest.current))}
          onImport={(data) => {
            store(data)
            goHome()
          }}
          onBack={() => setSettingsOpen(false)}
          onHome={goHome}
          onInstall={installWay === 'button' || installWay === 'closed' ? install : undefined}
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
          onBack={closePicking}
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
        if (teaching) {
          return (
            <FirstGuide
              onFight={() => {
                setTeaching(false)
                store({ ...latest.current, learned: true })
                send({ type: 'fight' })
              }}
            />
          )
        }
        return <Meet run={run} onFight={() => (data.learned ? send({ type: 'fight' }) : setTeaching(true))} />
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
        return (
          <BattleScreen
            battle={before ? shownBattle(before, now, stage) : now}
            foeIndex={run.stage}
            stage={stage}
            scene={before ? sceneOf(now, use) : null}
            onSkill={(use) => send({ type: 'useSkill', use })}
            onAct={(action) => send({ type: 'act', action })}
            onContinue={() => send({ type: 'continue' })}
            onSettings={() => setSettingsOpen(true)}
          />
        )
      }
    }
  }

  /** 첫 화면 위쪽에만 띄우는 알림. 게임 중에는 띄우지 않는다. 한 번에 하나만, 급한 것부터 */
  const notice = () => {
    if (depth > 0 || newer) return null
    if (saveFailed === 'open') return <SaveFailed onClose={() => setSaveFailed('closed')} />
    if (updateReady) return <UpdateReady onUpdate={() => void applyUpdate()} />
    if (installWay !== 'button' && installWay !== 'guide') return null
    return <InstallOffer onInstall={installWay === 'button' ? install : null} onClose={closeInstall} />
  }

  const onTap = (e: MouseEvent) => {
    wakeSound()
    // 화면이 옛 상태였으면 누른 것은 버리고 최신 상태를 보여 준다.
    if (catchUp()) return e.stopPropagation()
    // 키보드로 누르면 detail이 0이다.
    const on = (e.target as Element).closest('button') ?? e.target
    if (e.detail > 0 && isStray({ x: e.clientX, y: e.clientY, at: e.timeStamp, on })) e.stopPropagation()
  }

  const { colors } = theme
  const style = {
    '--muted': colors.muted,
    '--pace': CONFIG.speeds[data.settings.speed].pace,
    color: colors.text,
    ...theme.painted.skin,
  } as CSSProperties
  return (
    <LookProvider theme={theme} lang={lang}>
      {/* 스킬과 카드 공개는 아무 데나 눌러 건너뛴다. 상대의 행동은 놓치지 않게 끝까지 보여 준다. */}
      <div className="app" style={style} onPointerDown={wakeSound} onClickCapture={onTap} onClick={() => SKIPPABLE.includes(stage) && endStage()}>
        <StageHost
          pace={CONFIG.speeds[data.settings.speed].pace}
          frameRate={data.settings.frameRate}
          next={hasRun ? currentFoe(run) : null}
        >
          {screen()}
        </StageHost>
        {notice()}
      </div>
    </LookProvider>
  )
}
