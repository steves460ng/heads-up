/** SF 테마의 스킬과 물건 아이콘 */
import type { SkillId } from '../../../core/config.ts'
import type { GoodsId, Icon } from '../../types.ts'

/** 번개처럼 튀는 플라스마 */
export const spark = 'M13.8 11 7 19.6h4L9.6 26.4 17 17h-4.2Z'

/** 32×32. 색이 없는 조각은 스킬의 색으로 칠한다. */
export const icons: Record<SkillId | GoodsId, Icon> = {
  // 끼워 넣은 기억 카드
  addCard: [
    ['M5 2h15l7 7v21H5Z'],
    ['M8 5h3v7H8Zm5 0h3v7h-3Zm5 1 3 3v3h-3Z', '#e8f6ff'],
    ['M14 16h5v4h4v5h-4v4h-5v-4h-4v-5h4Z', '#12283c'],
  ],
  // 바늘이 끝까지 간 계기판
  raiseRank: [
    ['M16 4a14 14 0 0 1 12 21l-5-3a8 8 0 1 0-14 0l-5 3A14 14 0 0 1 16 4Z'],
    ['m14 20 12-11-8 14a3 3 0 1 1-4-3Z', '#fff'],
    ['m2 17 3-1 1 3-3 1ZM7 7l3 2-2 3-3-2Z', '#12283c'],
  ],
  // 돌고 도는 회로
  changeSuit: [
    ['M3 14A13 13 0 0 1 25 6l3-3v11H17l4-4A8 8 0 0 0 9 14Z'],
    ['M29 18A13 13 0 0 1 7 26l-3 3V18h11l-4 4a8 8 0 0 0 12-4Z', '#7af0ff'],
    ['M13 13h6v6h-6Z', '#fff'],
  ],
  swapCard: [['m2 7 11-4 5 17-11 4Z'], ['m18 9 12 3-4 17-12-3Z', '#d8f4ff'], ['m20 14 6 1.5-2 8-6-1.5Z', '#2a6a9a']],
  // 훑어보는 눈
  peekCard: [
    ['M1 16Q16 0 31 16 16 32 1 16Z'],
    ['M16 8a8 8 0 1 1 0 16 8 8 0 0 1 0-16Z', '#0c2036'],
    ['M16 11a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z', '#ff5a6a'],
    ['M0 15h32v2H0Z', '#eaffff'],
  ],
  extraDamage: [['M19 1 5 18h8l-3 13 17-19h-9l5-11Z'], ['M17 6 10 16h6l-2 8 8-10h-7Z', '#fff']],
  reduceDamage: [
    ['M16 1 28 8v16l-12 7L4 24V8Z'],
    ['M16 5v22l-8.5-5V10Z', '#ffffff66'],
    ['m16 9 6 3.5v7L16 23l-6-3.5v-7Z', '#12283c'],
    ['m16 12 3.5 2v4L16 20l-3.5-2v-4Z', '#eaffff'],
  ],
  // 표적에 붙은 추적탄
  foldBonus: [
    [
      'M14 1h4v5a10 10 0 0 1 8 8h5v4h-5a10 10 0 0 1-8 8v5h-4v-5a10 10 0 0 1-8-8H1v-4h5a10 10 0 0 1 8-8Zm2 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z',
    ],
    ['M16 12a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z', '#fff'],
  ],
  // 심장을 조이는 렌치
  healOnWin: [
    ['M16 30C0 19 2 6 9 5c4 0 6 3 7 5 1-2 3-5 7-5 7 1 9 14-7 25Z'],
    ['m9 12 3 3 3-1 1-3-3-3c4-1 7 2 6 6l6 6-3 3-6-6c-4 1-8-1-7-5Z', '#fff'],
  ],
  // 비상 단추
  surviveOnce: [
    ['M16 3a10 10 0 0 1 10 10v5H6v-5A10 10 0 0 1 16 3Z'],
    ['M3 18h26v5H3Zm3 6h20v6H6Z', '#5a6a80'],
    ['m17 5-6 7h4l-1 5 6-7h-4Z', '#fff'],
  ],
  // 지워지는 기록
  safeFirstAdd: [
    ['M4 2h24v16H4Z'],
    ['M8 6h16v2H8Zm0 4h11v2H8Z', '#fff'],
    ['M4 20h4v4H4Zm6 1h4v4h-4Zm6-1h4v4h-4Zm7 1h4v4h-4ZM7 27h3v3H7Zm9 0h3v3h-3Z', '#e08aff'],
  ],
  fullEnergy: [['M12 1h8v3h5v27H7V4h5Z'], ['M10 8h12v5H10Zm0 6.5h12v5H10ZM10 21h12v6H10Z', '#d8f8ff']],
}
