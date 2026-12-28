/** 런의 단계에 맞는 화면을 고른다. */
import { canRevive, countRevivesLeftInRun, countRevivesLeftToday, type Run } from '../core/run.ts'
import { BattleScreen } from './battle/BattleScreen.tsx'
import { Result, Revive } from './endScreens.tsx'
import { Exchange, PickSkill } from './rewardScreens.tsx'
import { FirstGuide, Meet } from './startScreens.tsx'
import { getToday, type GameControl } from './useGame.ts'

interface Props {
  run: Run
  control: GameControl
  /** 첫 전투 전에 싸우는 법을 보여 주는 중인지 */
  isTeaching: boolean
  onTeach: (isTeaching: boolean) => void
  onSettings: () => void
  onStartRun: (level: number) => void
  onHome: () => void
}

/** 고르기, 거래소, 상대 소개, 전투, 부활, 결과 중 지금 단계의 화면 */
export function RunScreen(props: Props) {
  const { run, control } = props
  const { send } = control
  switch (run.phase) {
    case 'pickSkill':
      return (
        <PickSkill
          run={run}
          onPick={(skill, drop) => send({ type: 'pickSkill', skill, drop })}
          onRest={() => send({ type: 'rest' })}
        />
      )
    case 'exchange':
      return (
        <Exchange
          run={run}
          onBuy={(item, drop) => send({ type: 'buy', item, drop })}
          onLeave={() => send({ type: 'leaveExchange' })}
        />
      )
    case 'meet':
      return <MeetOrTeach {...props} />
    case 'battle':
      return <BattleOfRun {...props} />
    case 'revive':
      return <ReviveOfRun {...props} />
    case 'result':
      return (
        <Result
          run={run}
          records={control.data.records}
          onNext={() => props.onStartRun(run.level + 1)}
          onAgain={() => props.onStartRun(run.level)}
          onHome={props.onHome}
        />
      )
  }
}

/** 상대 소개. 처음 하는 사람은 싸우기 전에 싸우는 법을 한 번 본다 */
function MeetOrTeach({ run, control, isTeaching, onTeach }: Props) {
  const { data, change, send } = control
  const fight = () => send({ type: 'fight' })
  if (!isTeaching) return <Meet run={run} onFight={() => (data.learned ? fight() : onTeach(true))} />

  const finishTeaching = () => {
    onTeach(false)
    change({ learned: true })
    fight()
  }
  return <FirstGuide onFight={finishTeaching} />
}

/** 전투. 연출하는 동안에는 아직 나오지 않은 결과를 감춘다 */
function BattleOfRun({ run, control, onSettings }: Props) {
  const { send, replay } = control
  const { battle, moment, scene } = replay.getShown(run.battle!)
  return (
    <BattleScreen
      battle={battle}
      foeIndex={run.stage}
      moment={moment}
      scene={scene}
      onSkill={(use) => send({ type: 'useSkill', use })}
      onAct={(action) => send({ type: 'act', action })}
      onContinue={() => send({ type: 'continue' })}
      onSettings={onSettings}
    />
  )
}

/** 쓰러진 뒤의 부활 */
function ReviveOfRun({ run, control }: Props) {
  const { game, send } = control
  const today = getToday()
  return (
    <Revive
      run={run}
      leftInRun={countRevivesLeftInRun(run, game.revives)}
      leftToday={countRevivesLeftToday(game, today)}
      isAllowed={canRevive(run, game, today)}
      onYes={() => send({ type: 'revive' })}
      onNo={() => send({ type: 'giveUp' })}
    />
  )
}
