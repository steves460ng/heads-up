/** 아포칼립스 테마의 그림: 문양, 아이콘, 배경, 초상, 3D 무대, 화면의 색과 글꼴 */
import type { OpponentId } from '../../../core/config.ts'
import type { Painted } from '../../types.ts'
import { openWorkshop } from '../../common/painted/workshop.ts'
import { icons, spark } from './icons.ts'

/** 상대마다 다른 배경 그림의 주소 */
const backdrop = (who: OpponentId) => new URL(`./art/bg-${who}.webp`, import.meta.url).href
const table = new URL('./art/table.webp', import.meta.url).href
const cardBack = new URL('./art/back.webp', import.meta.url).href

export const painted: Painted = {
  suits: {
    damage: { art: new URL('./art/suit-damage.webp', import.meta.url).href, color: '#5fb02e' },
    resource: { art: new URL('./art/suit-resource.webp', import.meta.url).href, color: '#ffb02e' },
    heal: { art: new URL('./art/suit-heal.webp', import.meta.url).href, color: '#e8392e' },
    disrupt: { art: new URL('./art/suit-disrupt.webp', import.meta.url).href, color: '#4a8ad8' },
  },
  cardBack,
  icons,
  spark,
  backdrop,
  portrait: (who) => new URL(`./art/face-${who}.webp`, import.meta.url).href,
  async openStage() {
    const { ACTORS } = await import('./actors.ts')
    const { sculpt, close } = openWorkshop(new Worker(new URL('./sculptor.ts', import.meta.url), { type: 'module' }))
    return {
      kit: { actors: ACTORS, sculpt, backdrop: (who) => backdrop(who as OpponentId), table, cardBack, edge: '#6a4a34' },
      close,
    }
  },
  flame: {
    coward: '#b4e02e',
    bluffer: '#c65aff',
    charger: '#ff2a3a',
    honest: '#5ab0ff',
    rock: '#d8f03a',
    ambusher: '#ff5a8c',
    fickle: '#8af04a',
    avenger: '#62c0ff',
    mimic: '#5ae8ea',
    ruler: '#ff3f78',
  },
  skin: {
    '--oak': '#120c08',
    '--ink': '#f4e8d0',
    '--brass': '#c87a3a',
    '--hearth': '#46301c',
    '--panel': '#21170f',
    '--edge': '#75552f',
    '--plate': 'linear-gradient(#54402c, #2e2216)',
    '--frame': '#c8bca8 #8a7a68 #54483e #b0a290',
    '--unlit': '#40342a',
    '--display-font': "'Black Han Sans', 'Gowun Dodum', sans-serif",
    '--number-font': "'Black Ops One', 'Black Han Sans', sans-serif",
    '--synth': 'none',
  },
}
