/** 모든 테마가 함께 쓰는 색 */
import type { Theme } from '../types.ts'

export const white = '#f8f8f8'
export const black = '#000000'

/** 스킬 색은 역할마다 같다. 테마를 바꿔도 다시 외우지 않게 한다. */
export const skillColors: Theme['colors']['skills'] = {
  addCard: { base: '#f0c838', shade: '#b08818', text: black },
  raiseRank: { base: '#38b8a8', shade: '#187868', text: black },
  changeSuit: { base: '#d070e0', shade: '#883898', text: black },
  swapCard: { base: '#a098f8', shade: '#5c50b0', text: black },
  peekCard: { base: '#c8d0d8', shade: '#788088', text: black },
  extraDamage: { base: '#f07048', shade: '#a84020', text: black },
  reduceDamage: { base: '#78a8f0', shade: '#4068a8', text: black },
  foldBonus: { base: '#d8a868', shade: '#906830', text: black },
  healOnWin: { base: '#70d060', shade: '#388030', text: black },
  surviveOnce: { base: '#f090b0', shade: '#a85070', text: black },
}
