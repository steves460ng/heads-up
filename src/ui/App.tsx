import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { CONFIG } from '../core/config.ts'
import { localDate, newDaily, revivesLeftToday, step, type Game, type GameAction } from '../core/run.ts'
import { emptySave, loadSave, writeSave, type Lang, type SaveData, type Settings } from '../core/save.ts'
import type { Theme } from '../themes/types.ts'
import { BattleScreen, type Stage } from './BattleScreen.tsx'
import { Exchange, Intro, Meet, PickSkill, Result, Revive, SettingsScreen } from './screens.tsx'
import { LookProvider } from './theme.tsx'

const storage = () => window.localStorage
const today = () => localDate(new Date())
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!

const browserLang = (): Lang => (navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en')
const gameOf = (data: SaveData): Game => ({ run: data.run, daily: data.daily ?? newDaily(today()) })

export function App({ theme }: { theme: Theme }) {
  const [data, setData] = useState(() => loadSave(storage))
  /** 연출이 끝날 때까지 보여 줄 행동 전 상태 */
  const [before, setBefore] = useState<Game | null>(null)
  const [stage, setStage] = useState<Stage>('choose')
  const [atHome, setAtHome] = useState(true)
  const [settingsOpen, setSettingsOpen] = useState(false)
  // 같은 순간에 두 번 눌러도 항상 최신 상태에서 계산한다.
  const latest = useRef(data)
  const timers = useRef<number[]>([])
  const unit = usePixelUnit()

  const lang = data.settings.lang ?? browserLang()
  const text = theme.text[lang]
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = text.title
  }, [lang, text])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    // 중괄호가 필요하다. 요즘 브라우저의 scrollTo는 Promise를 돌려주어 React가 정리 함수로 오해한다.
    window.scrollTo(0, 0)
  }, [atHome, settingsOpen, data.run?.phase])

  const store = (next: SaveData) => {
    latest.current = next
    writeSave(storage, next)
    setData(next)
  }

  const clearStage = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setBefore(null)
    setStage('choose')
  }

  const send = (action: GameAction) => {
    if (timers.current.length) return // 연출 중
    const game = gameOf(latest.current)
    const next = step(game, action, today())
    if (next === game) return
    // 결과를 먼저 저장하고 나서 연출한다. 중간에 새로고침해도 결과는 그대로다.
    store({ ...latest.current, ...next })
    if (action.type !== 'act') return
    const { think, reveal } = CONFIG.speeds[latest.current.settings.speed]
    setBefore(game)
    setStage('think')
    timers.current = [
      window.setTimeout(() => setStage('reveal'), think),
      window.setTimeout(clearStage, think + reveal),
    ]
  }

  const startRun = () => {
    send({ type: 'newRun', seed: newSeed() })
    setAtHome(false)
  }
  const changeSettings = (settings: Settings) => store({ ...latest.current, settings })
  const goHome = () => {
    clearStage()
    setSettingsOpen(false)
    setAtHome(true)
  }

  const { run, daily } = gameOf(data)
  const left = revivesLeftToday(daily, today())

  const screen = () => {
    if (settingsOpen) {
      return (
        <SettingsScreen
          settings={data.settings}
          lang={lang}
          inRun={!atHome}
          onChange={changeSettings}
          onReset={() => {
            store(emptySave())
            goHome()
          }}
          onBack={() => setSettingsOpen(false)}
          onHome={goHome}
        />
      )
    }
    if (atHome || !run) {
      return (
        <Intro
          hasRun={run !== null && run.phase !== 'result'}
          revivesLeft={left}
          onNew={startRun}
          onResume={() => setAtHome(false)}
          onSettings={() => setSettingsOpen(true)}
        />
      )
    }
    switch (run.phase) {
      case 'pickSkill':
        return <PickSkill run={run} onPick={(skill) => send({ type: 'pickSkill', skill })} />
      case 'exchange':
        return (
          <Exchange run={run} onBuy={(item) => send({ type: 'buy', item })} onLeave={() => send({ type: 'leaveExchange' })} />
        )
      case 'meet':
        return <Meet run={run} onFight={() => send({ type: 'fight' })} />
      case 'revive':
        return <Revive run={run} left={left} onYes={() => send({ type: 'revive' })} onNo={() => send({ type: 'giveUp' })} />
      case 'result':
        return <Result run={run} onAgain={startRun} onHome={goHome} />
      case 'battle': {
        const now = run.battle!
        const old = before?.run?.battle
        // 행동을 공개하는 동안에는 투지와 행동만 새 값으로 바꾸고, 카드와 결과는 아직 감춘다.
        const shown = !old || stage === 'choose' ? now : stage === 'think' ? old : { ...old, heat: now.heat, lastActions: now.lastActions }
        return (
          <BattleScreen
            battle={shown}
            foeIndex={run.stage}
            stage={stage}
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
    marginLeft: `${unit.left}px`,
    color: colors.text,
  } as CSSProperties
  return (
    <LookProvider theme={theme} lang={lang}>
      <div className="app" style={style}>
        {screen()}
      </div>
    </LookProvider>
  )
}

const DESIGN = { width: 360, height: 620 }

/**
 * 디자인 1px이 화면의 실제 픽셀 정수 개가 되는 크기를 고른다. 도트와 글자가 흐려지지 않는다.
 * 폭은 반드시 맞추고, 높이가 남을 때만 더 키운다. 브라우저 확대(zoom)는 그대로 따른다.
 */
function measure() {
  const ratio = window.devicePixelRatio || 1
  const width = document.documentElement.clientWidth
  const byWidth = Math.floor((width * ratio) / DESIGN.width)
  const byHeight = Math.floor((window.innerHeight * ratio) / DESIGN.height)
  const dots = Math.max(1, Math.min(byWidth, Math.max(byHeight, Math.round(ratio))))
  const size = dots / ratio
  const left = Math.max(0, Math.floor(((width - DESIGN.width * size) * ratio) / 2)) / ratio
  return { size, left }
}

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
