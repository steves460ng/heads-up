/** 설정: 언어, 속도, 소리, 부활 횟수, 규칙 설명, 저장 데이터 */
import { useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { SUITS } from '../core/cards.ts'
import { CONFIG, SPEEDS } from '../core/config.ts'
import { CATEGORIES } from '../core/hand.ts'
import type { ReviveLimits } from '../core/run.ts'
import { readSave, type SaveData } from '../core/save.ts'
import { FRAME_RATES, LANGS, type Lang, type Settings } from '../core/settings.ts'
import { Box, Button, Choice, Fact, getSuitEffectText, SuitArt } from './parts.tsx'
import { useLook } from './theme.tsx'

/** 언어 이름은 어느 언어로 보고 있든 그 언어로 쓴다. */
const LANG_NAMES: Record<Lang, string> = { ko: '한국어', en: 'English' }
const REPO_URL = 'https://github.com/steves460ng/heads-up'

interface Props {
  settings: Settings
  lang: Lang
  isInRun: boolean
  onChange: (settings: Settings) => void
  revives: ReviveLimits
  onRevives: (revives: ReviveLimits) => void
  onReset: () => void
  onExport: () => void
  onImport: (data: SaveData) => void
  onBack: () => void
  onHome: () => void
  /** 설치 창을 열 수 있을 때만 */
  onInstall?: (() => void) | undefined
}

/** 왼쪽에 바꾸는 값, 오른쪽에 규칙과 저장 데이터를 둔다 */
export function SettingsScreen(props: Props) {
  const { theme, text } = useLook()
  const { colors } = theme
  return (
    <main className="screen settings">
      <div className="part controls">
        <h2>{text.settings.title}</h2>
        <SettingChoices {...props} />
        <Button surface={colors.primary} onClick={props.onBack}>
          {text.common.back}
        </Button>
        {props.isInRun && (
          <Button surface={colors.panel} onClick={props.onHome}>
            {text.settings.home}
          </Button>
        )}
      </div>
      <div className="part">
        <Guide />
        {props.onInstall && (
          <Button surface={colors.panel} onClick={props.onInstall}>
            {text.system.install}
          </Button>
        )}
        <Button surface={colors.panel} onClick={props.onExport}>
          {text.settings.exportSave}
        </Button>
        <ImportSave onImport={props.onImport} />
        <ConfirmReset onReset={props.onReset} />
        <a className="muted source" href={REPO_URL} target="_blank" rel="noreferrer">
          {text.settings.source}
        </a>
      </div>
    </main>
  )
}

/** 여러 값 중 하나를 고르는 설정 */
function SettingChoices({ settings, lang: chosenLang, onChange, revives, onRevives }: Props) {
  const { language, speed: speedTitle, speeds, frameRate: frameRateTitle, ...labels } = useLook().text.settings
  return (
    <>
      <Choice
        title={language}
        values={LANGS}
        chosen={chosenLang}
        getName={(lang) => LANG_NAMES[lang]}
        onChoose={(lang) => onChange({ ...settings, lang })}
      />
      <Choice
        title={speedTitle}
        values={SPEEDS}
        chosen={settings.speed}
        getName={(speed) => speeds[speed]}
        onChoose={(speed) => onChange({ ...settings, speed })}
      />
      <Choice
        title={frameRateTitle}
        values={FRAME_RATES}
        chosen={settings.frameRate}
        getName={labels.frameRates}
        onChoose={(frameRate) => onChange({ ...settings, frameRate })}
      />
      <Choice
        title={labels.sound}
        values={['on', 'off']}
        chosen={settings.sound ? 'on' : 'off'}
        getName={(state) => labels[state]}
        onChoose={(state) => onChange({ ...settings, sound: state === 'on' })}
      />
      {(['perRun', 'perDay'] as const).map((limit) => (
        <Choice
          key={limit}
          title={labels.revives[limit]}
          values={CONFIG.revive.choices[limit]}
          chosen={revives[limit]}
          getName={labels.reviveCount}
          onChoose={(count) => onRevives({ ...revives, [limit]: count })}
        />
      ))}
    </>
  )
}

/** 파일에서 저장 데이터를 불러온다. 지금 진행을 덮어쓰므로 한 번 더 묻는다. */
function ImportSave({ onImport }: { onImport: (data: SaveData) => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { importSave, importAsk, importYes, importBad } = text.settings
  const fileInput = useRef<HTMLInputElement>(null)
  /** 불러올지 묻는 중인 데이터. 읽을 수 없는 파일이면 'bad' */
  const [incoming, setIncoming] = useState<SaveData | 'bad' | null>(null)

  const readFile = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0]
    // 같은 파일을 다시 골라도 바뀐 것으로 친다.
    target.value = ''
    if (!file) return
    const content = await file.text().catch(() => '')
    setIncoming(readSave(content) ?? 'bad')
  }
  return (
    <>
      <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={readFile} />
      {incoming === 'bad' && (
        <p role="alert" style={{ color: colors.danger }}>
          {importBad}
        </p>
      )}
      {incoming && incoming !== 'bad' ? (
        <Confirm question={importAsk} yes={importYes} onYes={() => onImport(incoming)} onNo={() => setIncoming(null)} />
      ) : (
        <Button surface={colors.panel} onClick={() => fileInput.current?.click()}>
          {importSave}
        </Button>
      )}
    </>
  )
}

/** 저장 데이터를 지우고 새로 시작한다. 되돌릴 수 없으므로 한 번 더 묻는다. */
export function ConfirmReset({ onReset }: { onReset: () => void }) {
  const { theme, text } = useLook()
  const { reset, resetAsk, resetYes } = text.settings
  const [isAsking, setIsAsking] = useState(false)
  if (isAsking) {
    return <Confirm question={resetAsk} yes={resetYes} onYes={onReset} onNo={() => setIsAsking(false)} />
  }
  return (
    <Button surface={theme.colors.panel} onClick={() => setIsAsking(true)}>
      {reset}
    </Button>
  )
}

/** 정말 할지 묻는 문구와 두 버튼 */
function Confirm(props: { question: string; yes: string; onYes: () => void; onNo: () => void }) {
  const { theme, text } = useLook()
  return (
    <>
      <p role="alert">{props.question}</p>
      <Button surface={theme.colors.price} onClick={props.onYes}>
        {props.yes}
      </Button>
      <Button surface={theme.colors.panel} onClick={props.onNo}>
        {text.common.cancel}
      </Button>
    </>
  )
}

/** 싸우는 법, 족보의 위력, 문양의 효과 */
function Guide(): ReactNode {
  const { text } = useLook()
  const { howTo, howToLines, handGuide, suitGuide, suitRule } = text.settings
  return (
    <>
      <Box title={howTo}>
        {howToLines(CONFIG.heat.maxBurn).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </Box>
      <Box title={handGuide}>
        {[...CATEGORIES].reverse().map((category) => (
          <Fact key={category} label={text.hands[category]} value={`${CONFIG.handPower[category]}`} />
        ))}
      </Box>
      <Box title={suitGuide}>
        {SUITS.map((suit) => (
          <div className="suit-guide" key={suit}>
            <SuitArt suit={suit} />
            <p>
              {text.suits[suit].name}
              <br />
              <span className="muted">{getSuitEffectText(text, suit)}</span>
            </p>
          </div>
        ))}
        <p className="muted">{suitRule}</p>
      </Box>
    </>
  )
}
