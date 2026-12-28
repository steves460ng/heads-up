/** 게임 전체. 지금 어느 화면에 있는지 기억하고, 그 화면과 알림을 그린다. */
import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react'
import { CONFIG } from '../core/config.ts'
import { countRevivesLeftToday, getCurrentFoe } from '../core/run.ts'
import { makeEmptySave, readRawSave, serialize, setAside } from '../core/save.ts'
import type { Lang, Settings } from '../core/settings.ts'
import type { Theme } from '../themes/types.ts'
import { useBack } from './back.ts'
import { getBrowserLang, getStorage } from './device.ts'
import { RecordsScreen } from './endScreens.tsx'
import { exportSave, protectSave } from './files.ts'
import { closeInstallOffer, openInstallPrompt, useInstallWay } from './install.ts'
import { RunScreen } from './RunScreen.tsx'
import { SettingsScreen } from './SettingsScreen.tsx'
import { wakeSound } from './sound.ts'
import { StageHost } from './stage.tsx'
import { Intro, NewRun } from './startScreens.tsx'
import { InstallOffer, NewerSave, SaveFailed, UpdateReady } from './system.tsx'
import { createStrayTapFilter } from './taps.ts'
import { LookProvider } from './theme.tsx'
import { applyUpdate, useUpdateReady } from './updates.ts'
import { getToday, useGame, type GameControl } from './useGame.ts'

type Themes = readonly [Theme, ...Theme[]]

/** 지금 보고 있는 곳 */
interface Place {
  isAtHome: boolean
  /** 새 런의 테마와 난이도를 고르는 중이면 미리 보는 테마 */
  previewTheme: Theme | null
  isSettingsOpen: boolean
  isRecordsOpen: boolean
  /** 첫 전투 전에 싸우는 법을 보여 주는 중인지 */
  isTeaching: boolean
}
const HOME: Place = {
  isAtHome: true,
  previewTheme: null,
  isSettingsOpen: false,
  isRecordsOpen: false,
  isTeaching: false,
}

/** 새 런의 시드 */
const makeSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!

/** 저장에 적힌 테마. 없거나 모르는 이름이면 첫 번째 */
const findSavedTheme = (themes: Themes, id: string | null) => themes.find((theme) => theme.id === id) ?? themes[0]

/** 저장과 화면의 위치를 잇고, 지금 화면을 테마로 감싸 그린다 */
export function App({ themes }: { themes: Themes }) {
  const [place, setPlace] = useState(HOME)
  const move = (changes: Partial<Place>) => setPlace((current) => ({ ...current, ...changes }))
  const control = useGame(() => move({ isTeaching: false }))
  const { data, replay } = control
  const navigation = makeNavigation(control, place, setPlace, move)

  const lang = data.settings.lang ?? getBrowserLang()
  const theme = place.previewTheme ?? findSavedTheme(themes, data.settings.theme)
  const { pace } = CONFIG.speeds[data.settings.speed]
  usePageTitle(theme, lang)
  useScrollToTop(place, data.run?.phase)

  const { depth, depthUnderSettings } = countDepth(place, data.run !== null)
  useBack(control.isBlockedByNewer ? 0 : depth, (target) => {
    if (target >= depthUnderSettings) move({ isSettingsOpen: false })
    else navigation.leaveScreen()
  })
  const handleTap = useTapGuard(control.catchUp)

  const style = {
    '--muted': theme.colors.muted,
    '--pace': pace,
    color: theme.colors.text,
    ...theme.painted.skin,
  } as CSSProperties
  return (
    <LookProvider theme={theme} lang={lang}>
      <div
        className="app"
        style={style}
        onPointerDown={wakeSound}
        onClickCapture={handleTap}
        // 스킬과 카드 공개는 아무 데나 눌러 건너뛴다.
        onClick={replay.skip}
      >
        <StageHost
          pace={pace}
          frameRate={data.settings.frameRate}
          nextFoe={hasRunToResume(control) ? getCurrentFoe(data.run!) : null}
        >
          <CurrentScreen themes={themes} lang={lang} control={control} place={place} navigation={navigation} />
        </StageHost>
        {depth === 0 && !control.isBlockedByNewer && <HomeNotice control={control} />}
      </div>
    </LookProvider>
  )
}

/** 이어 할 수 있는 런이 있는지 */
const hasRunToResume = ({ data: { run } }: GameControl) => run !== null && run.phase !== 'result'

type Navigation = ReturnType<typeof makeNavigation>

/** 화면을 옮겨 다니는 동작 */
function makeNavigation(
  control: GameControl,
  place: Place,
  setPlace: (place: Place) => void,
  move: (changes: Partial<Place>) => void,
) {
  const { latest, change, store, send, replay } = control
  const { previewTheme } = place
  const changeSettings = (settings: Settings) => change({ settings })
  const keepPreviewTheme = () => {
    if (previewTheme) changeSettings({ ...latest.current.settings, theme: previewTheme.id })
  }
  const goHome = () => {
    replay.clear()
    setPlace(HOME)
  }
  return {
    move,
    changeSettings,
    goHome,
    startRun: (level: number) => {
      void protectSave()
      // 테마는 런을 시작할 때만 바뀐다.
      keepPreviewTheme()
      send({ type: 'newRun', seed: makeSeed(), level })
      move({ previewTheme: null, isAtHome: false })
    },
    /** 첫 화면으로 돌아간다. 하던 런이 있으면 그 런의 테마를 그대로 둔다 */
    leaveScreen: () => {
      if (!hasRunToResume(control)) keepPreviewTheme()
      goHome()
    },
    /** 저장을 바꾸고 첫 화면으로 간다 */
    replaceSave: (data: Parameters<typeof store>[0]) => {
      store(data)
      goHome()
    },
  }
}

/** 화면의 깊이. 첫 화면 0, 거기서 연 화면과 런 1, 런에서 연 설정 2 */
function countDepth({ isAtHome, previewTheme, isRecordsOpen, isSettingsOpen }: Place, hasRun: boolean) {
  const isAwayFromHome = isRecordsOpen || previewTheme !== null || (!isAtHome && hasRun)
  const depthUnderSettings = isAwayFromHome ? 1 : 0
  return { depth: depthUnderSettings + Number(isSettingsOpen), depthUnderSettings }
}

/** 브라우저 탭의 제목과 문서의 언어를 맞춘다 */
function usePageTitle(theme: Theme, lang: Lang) {
  const { title } = theme.text[lang]
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = title
  }, [lang, title])
}

/** 화면이 바뀌면 맨 위부터 보여 준다 */
function useScrollToTop(place: Place, phase: string | undefined) {
  const { isAtHome, previewTheme, isSettingsOpen, isRecordsOpen, isTeaching } = place
  useEffect(() => {
    // 중괄호가 필요하다. 요즘 브라우저의 scrollTo는 Promise를 돌려주어 React가 정리 함수로 오해한다.
    window.scrollTo(0, 0)
  }, [isAtHome, previewTheme === null, isSettingsOpen, isRecordsOpen, isTeaching, phase])
}

/** 버튼까지 가지 말아야 할 누름을 막는다 */
function useTapGuard(catchUp: () => boolean) {
  const [isStrayTap] = useState(createStrayTapFilter)
  return (event: MouseEvent) => {
    wakeSound()
    // 화면이 옛 상태였으면 누른 것은 버리고 최신 상태를 보여 준다.
    if (catchUp()) {
      event.stopPropagation()
      return
    }
    const isFromKeyboard = event.detail === 0
    if (isFromKeyboard) return
    const target = (event.target as Element).closest('button') ?? event.target
    if (isStrayTap({ x: event.clientX, y: event.clientY, at: event.timeStamp, target })) event.stopPropagation()
  }
}

interface ScreenProps {
  themes: Themes
  lang: Lang
  control: GameControl
  place: Place
  navigation: Navigation
}

/** 지금 있는 곳의 화면 하나. 위에 겹쳐 연 것부터 살핀다 */
function CurrentScreen(props: ScreenProps) {
  const { themes, control, place, navigation } = props
  const { data, game } = control
  const { move } = navigation
  if (control.isBlockedByNewer) return <NewerSaveScreen {...props} />
  if (place.isSettingsOpen) return <GameSettings {...props} />
  if (place.isRecordsOpen) {
    return <RecordsScreen records={data.records} onBack={() => move({ isRecordsOpen: false })} />
  }
  if (place.previewTheme) {
    return (
      <NewRun
        themes={themes}
        cleared={game.cleared}
        hasRun={hasRunToResume(control)}
        onTheme={(previewTheme) => move({ previewTheme })}
        onPick={navigation.startRun}
        onBack={navigation.leaveScreen}
      />
    )
  }
  if (place.isAtHome || !game.run) return <HomeScreen {...props} />
  return (
    <RunScreen
      run={game.run}
      control={control}
      isTeaching={place.isTeaching}
      onTeach={(isTeaching) => move({ isTeaching })}
      onSettings={() => move({ isSettingsOpen: true })}
      onStartRun={navigation.startRun}
      onHome={navigation.goHome}
    />
  )
}

/** 첫 화면 */
function HomeScreen({ themes, control, navigation: { move } }: ScreenProps) {
  const { data, game } = control
  return (
    <Intro
      hasRun={hasRunToResume(control)}
      revives={game.revives}
      revivesLeft={countRevivesLeftToday(game, getToday())}
      onNew={() => move({ previewTheme: findSavedTheme(themes, data.settings.theme) })}
      onResume={() => move({ isAtHome: false })}
      onRecords={() => move({ isRecordsOpen: true })}
      onSettings={() => move({ isSettingsOpen: true })}
    />
  )
}

/** 더 새 버전의 저장을 만났을 때. 덮어쓰지 않고 어떻게 할지 묻는다 */
function NewerSaveScreen({ control, navigation }: ScreenProps) {
  const startOver = () => {
    if (!setAside(getStorage)) return
    control.unblock()
    navigation.replaceSave(makeEmptySave())
  }
  return (
    <NewerSave
      onUpdate={() => void applyUpdate()}
      onExport={() => exportSave(readRawSave(getStorage) ?? '')}
      onStartOver={startOver}
    />
  )
}

/** 설정 화면 */
function GameSettings({ lang, control, place, navigation }: ScreenProps) {
  const { data, latest, change } = control
  const installWay = useInstallWay()
  const canInstall = installWay === 'button' || installWay === 'closed'
  return (
    <SettingsScreen
      settings={data.settings}
      lang={lang}
      isInRun={!place.isAtHome}
      onChange={navigation.changeSettings}
      revives={data.revives}
      onRevives={(revives) => change({ revives })}
      onReset={() => navigation.replaceSave(makeEmptySave())}
      onExport={() => exportSave(serialize(latest.current))}
      onImport={navigation.replaceSave}
      onBack={() => navigation.move({ isSettingsOpen: false })}
      onHome={navigation.goHome}
      onInstall={canInstall ? openInstallPrompt : undefined}
    />
  )
}

/** 첫 화면 위쪽에만 띄우는 알림. 게임 중에는 띄우지 않는다. 한 번에 하나만, 급한 것부터 */
function HomeNotice({ control }: { control: GameControl }) {
  const isUpdateReady = useUpdateReady()
  const installWay = useInstallWay()
  if (control.hasSaveFailure) return <SaveFailed onClose={control.closeSaveFailure} />
  if (isUpdateReady) return <UpdateReady onUpdate={() => void applyUpdate()} />
  if (installWay !== 'button' && installWay !== 'guide') return null
  return <InstallOffer onInstall={installWay === 'button' ? openInstallPrompt : null} onClose={closeInstallOffer} />
}
