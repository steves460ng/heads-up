/** 판타지 테마의 그림: 문양, 아이콘, 배경, 초상, 3D 무대, 화면의 색과 글꼴 */
import type { OpponentId } from '../../../core/config.ts'
import type { Painted } from '../../types.ts'
import { openWorkshop } from '../../common/painted/workshop.ts'
import { icons } from './icons.ts'

/** 새 URL로 쓰면 Vite 밖(문서를 만드는 Node)에서도 읽힌다. */
/** 상대마다 다른 배경 그림의 주소 */
const backdrop = (who: OpponentId) => new URL(`./art/bg-${who}.webp`, import.meta.url).href
const table = new URL('./art/table.webp', import.meta.url).href
const cardBack = new URL('./art/back.webp', import.meta.url).href

export const painted: Painted = {
  suits: {
    damage: { art: new URL('./art/suit-damage.webp', import.meta.url).href, color: '#4fae3e' },
    resource: { art: new URL('./art/suit-resource.webp', import.meta.url).href, color: '#ffb02e' },
    heal: { art: new URL('./art/suit-heal.webp', import.meta.url).href, color: '#e8392e' },
    disrupt: { art: new URL('./art/suit-disrupt.webp', import.meta.url).href, color: '#3f86ea' },
  },
  cardBack,
  icons,
  spark: 'M12 14c2 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7Z',
  backdrop,
  portrait: (who) => new URL(`./art/face-${who}.webp`, import.meta.url).href,
  async openStage() {
    const { ACTORS } = await import('./actors.ts')
    const { sculpt, close } = openWorkshop(new Worker(new URL('./sculptor.ts', import.meta.url), { type: 'module' }))
    return { kit: { actors: ACTORS, sculpt, backdrop: (who) => backdrop(who as OpponentId), table, cardBack }, close }
  },
  /** 상대 투지의 색. 주황은 내 투지에만 쓴다. */
  flame: {
    coward: '#b4e02e',
    bluffer: '#e254ff',
    charger: '#ff4a50',
    honest: '#5aa8ff',
    rock: '#a884ff',
    ambusher: '#ff4f9a',
    fickle: '#7af04a',
    avenger: '#6fc4ff',
    mimic: '#3af0c0',
    ruler: '#4dff5a',
  },
}
