/** 판타지 테마: 색, 문구, 그림을 하나로 묶는다. */
import type { Theme } from '../types.ts'
import { skillColors, white } from '../common/colors.ts'
import { en } from './en.ts'
import { ko } from './ko.ts'
import { painted } from './painted/index.ts'

export const fantasy: Theme = {
  id: 'fantasy',
  painted,
  colors: {
    background: '#120a08',
    text: '#f3e6cb',
    muted: '#c4ab86',
    accent: '#ffd98a',
    danger: '#ff8a6a',
    table: '#2b1a12',
    tableEdge: '#c8913f',
    panel: { base: '#4a3020', shade: '#2a1810', text: '#f3e6cb' },
    primary: { base: '#b94a17', shade: '#74200b', text: white },
    fold: { base: '#2f5a78', shade: '#16304a', text: white },
    price: { base: '#a8281f', shade: '#64120e', text: white },
    disabled: { base: '#30241e', shade: '#1d1410', text: '#a8947a' },
    skills: skillColors,
    items: { safeFirstAdd: '#a038b0', fullEnergy: '#4078e8' },
    burn: [
      { base: '#93431c', shade: '#571f0d', text: white },
      { base: '#b34414', shade: '#74200b', text: white },
      { base: '#c44a10', shade: '#951f0a', text: white },
    ],
    bar: { player: '#6fc04a', ai: '#d8402f' },
    energy: { on: '#4078e8', off: '#383838' },
    heat: '#f08828',
    card: { base: '#f0e0a0', edge: '#b8a870' },
  },
  text: { ko, en },
}
