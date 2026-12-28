/** 3D 인물의 몸짓을 정한다. 패의 세기와 무관하게 이미 드러난 행동과 결과만 본다. */
import type { Battle } from '../../core/battle.ts'
import type { Cue } from '../../stage/types.ts'
import type { Standing } from '../director.ts'
import { getFoeAction, type Moment, type Scene } from '../replay.ts'

/** 상대가 지금 보여 주는 모습. 같은 beat가 이어지면 몸짓을 처음부터 되풀이하지 않는다. */
export function makeStanding(battle: Battle, moment: Moment, scene: Scene | null): Standing {
  const common = {
    heat: battle.heat.ai,
    beat: `${battle.round}-${battle.street}-${moment}-${battle.result?.kind ?? ''}`,
  }
  /** 장면이 바뀌어도 라운드 동안 이어지는 몸짓 */
  const hold = (cue: 'fold' | 'show'): Standing => ({ ...common, cue, beat: `${battle.round}-${cue}` })

  switch (moment) {
    case 'think':
      return { ...common, cue: 'think', burn: scene ? { by: 'me', count: scene.myBurn ?? 0 } : undefined }
    case 'mine':
      return { ...common, cue: 'idle', burn: { by: 'me', count: scene?.myBurn ?? 0 } }
    case 'toss':
      return { ...common, cue: 'idle' }
    case 'settle':
    case 'ponder':
      return { ...common, cue: 'think' }
    case 'flip':
    case 'strike':
      return hold('show')
    case 'reveal':
    case 'open': {
      const action = getFoeAction(battle)
      if (action?.type === 'fold') return hold('fold')
      const count = action?.amount ?? 0
      return { ...common, cue: count ? 'burn' : 'idle', burn: { by: 'foe', count } }
    }
  }
  const cue = getResultPose(battle)
  return cue === 'fold' || cue === 'show' ? hold(cue) : { ...common, cue }
}

/** 라운드가 끝난 뒤의 몸짓. 아직 끝나지 않았으면 가만히 선다 */
function getResultPose({ result, hp }: Battle): Cue {
  if (!result) return 'idle'
  if (hp.ai === 0) return 'fall'
  switch (result.kind) {
    case 'caught':
      return 'notice'
    case 'bothFold':
      return 'fold'
    case 'fold':
      return result.loser === 'ai' ? 'fold' : 'win'
    case 'showdown':
      return result.winner === 'player' ? 'hit' : 'win'
    case 'tie':
      return 'show'
  }
}
