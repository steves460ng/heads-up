import type { OpponentId } from '../../core/config.ts'
import type { Mood, Pix } from '../types.ts'
import { portrait, type Brush } from './paint.ts'

/** 상대 얼굴. docs/art/source의 좌표를 옮기고, 표정이 하나뿐이던 얼굴에 나머지 셋을 더했다. */
const K = '#000000'
const W = '#ececec'
const RED = '#d02828'
const GOLD = '#ecc83c'
const LIME = '#5cd05c'
const DARK = '#181820'
const MOUTH = '#401010'

/** 사람 꼴 머리. 바탕, 그늘, 밝은색 */
function head({ box }: Brush, base: string, shade: string, light: string, x = 10, w = 28, top = 10, h = 34) {
  box(x + 2, top, w - 4, h, base)
  box(x, top + 3, w, h - 10, base)
  box(x + w - 4, top + 3, 4, h - 10, shade)
  box(x + w - 6, top + h - 7, 4, 5, shade)
  box(x + 4, top + h, w - 8, 2, shade)
  box(x + 1, top + 5, 2, 9, light)
}

function goblin({ box, pair, crosses }: Brush, mood: Mood) {
  const [base, shade, light, dark] = ['#a8c030', '#687818', '#d8e860', '#303808']
  const [cap, capDark] = ['#8c5428', '#583010']
  const ear = { idle: 0, thinking: 0, caught: -3, hit: 4 }[mood]
  for (let i = 0; i < 5; i++) pair(i * 2, 19 + Math.floor((ear * (4 - i)) / 2) + (i >> 1), 3, 4 + i, base)
  pair(4, 21 + Math.floor(ear / 2), 6, 3, '#d07858')
  box(12, 10, 24, 20, base); box(14, 30, 20, 7, base); box(18, 37, 12, 5, base); box(21, 42, 6, 3, shade)
  box(33, 14, 3, 16, shade); box(31, 30, 3, 7, shade); box(27, 37, 3, 5, shade); box(13, 18, 1, 6, light)
  box(16, 3, 16, 3, cap); box(13, 6, 22, 5, cap); box(11, 10, 26, 3, capDark); box(31, 5, 3, 5, capDark)
  box(22, 6, 4, 3, GOLD); box(17, 4, 2, 5, '#b87840')
  if (mood === 'hit') crosses(14, 16, K)
  else {
    pair(14, mood === 'caught' ? 14 : 16, 8, mood === 'caught' ? 11 : 8, '#f8e048')
    if (mood === 'idle') { pair(17, 18, 3, 5, K); pair(14, 14, 8, 2, dark) }
    if (mood === 'thinking') {
      box(19, 18, 3, 5, K); box(31, 18, 3, 5, K)
      box(13, 14, 9, 2, dark); box(26, 13, 9, 2, dark); pair(14, 16, 8, 2, shade)
    }
    if (mood === 'caught') { pair(17, 18, 2, 3, K); pair(14, 12, 7, 1, dark) }
  }
  box(21, 22, 6, 7, light); box(20, 27, 8, 4, light); box(21, 31, 5, 3, base); box(25, 23, 2, 7, shade)
  box(22, 34, 2, 1, shade); pair(21, 29, 1, 1, dark)
  if (mood === 'idle') { box(16, 36, 16, 1, dark); for (const x of [18, 24, 28]) box(x, 37, 2, 2, W) }
  if (mood === 'thinking') { box(20, 37, 9, 1, dark); box(20, 38, 2, 2, W) }
  if (mood === 'caught' || mood === 'hit') { box(15, 34, 18, 8, base); box(30, 34, 3, 8, shade); box(18, 42, 12, 2, shade) }
  if (mood === 'caught') {
    box(18, 35, 12, 6, MOUTH); for (const x of [18, 22, 26]) box(x, 35, 2, 2, W)
    box(21, 39, 6, 2, RED)
  }
  if (mood === 'hit') { box(17, 35, 14, 5, MOUTH); box(19, 35, 2, 2, W); box(26, 35, 2, 2, W); box(22, 38, 2, 2, W) }
}

function jester({ box, pair, crosses, ...rest }: Brush, mood: Mood) {
  const purple = '#7838a8'
  head({ box, pair, crosses, ...rest }, '#f0dcc8', '#b89888', W, 10, 28, 12, 32)
  // 맞으면 모자가 처지고 방울이 떨어진다.
  const droop = mood === 'hit' ? 3 : 0
  for (let i = 0; i < 6; i++) {
    const y = (i < 4 ? 8 - i : 4) + (i < 3 ? droop : 0)
    box(4 + i * 3, y, 5, 6 + i, RED); box(39 - i * 3, y, 5, 6 + i, purple)
  }
  box(10, 12, 14, 4, RED); box(24, 12, 14, 4, purple); box(20, 15, 8, 2, GOLD)
  if (mood === 'hit') { box(2, 18, 5, 5, GOLD); box(42, 43, 5, 5, GOLD) } else pair(2, mood === 'caught' ? 10 : 14, 5, 5, GOLD)
  if (mood === 'hit') crosses(14, 20, K, 6)
  else if (mood === 'caught') { pair(13, 19, 9, 9, W); pair(17, 22, 2, 3, K) }
  else {
    pair(14, 21, 7, 5, W)
    if (mood === 'thinking') { pair(14, 21, 7, 2, '#b89888'); box(14, 23, 3, 3, K); box(27, 23, 3, 3, K); box(26, 18, 8, 1, K) }
    else { box(17, 21, 3, 5, K); box(29, 21, 3, 5, K) }
  }
  box(16, 18, 3, mood === 'caught' ? 1 : 2, RED); box(16, 28, 3, 3, RED); box(17, 31, 1, 2, RED)
  box(22, 27, 5, 4, RED)
  if (mood === 'idle') { box(14, 35, 20, 3, K); pair(12, 33, 2, 3, K); box(17, 35, 14, 2, W) }
  if (mood === 'thinking') { box(16, 36, 12, 2, K); box(28, 34, 5, 2, K); box(18, 36, 6, 1, W) }
  if (mood === 'caught') { box(13, 33, 22, 9, K); box(15, 33, 18, 2, W); box(18, 39, 12, 3, RED) }
  if (mood === 'hit') { box(15, 35, 18, 6, K); box(17, 35, 4, 2, W); box(25, 35, 3, 2, W); pair(13, 40, 2, 3, K) }
  for (let i = 0; i < 5; i++) box(9 + i * 6, 45, 6, 4, i % 2 ? RED : GOLD)
}

function orc({ box, pair, crosses }: Brush, mood: Mood) {
  const [base, shade, light, dark, tusk] = ['#4c8c3c', '#2c5824', '#78b858', '#183414', '#f0e4b8']
  box(20, 0, 8, 3, '#503018'); box(18, 3, 12, 3, RED); box(16, 6, 16, 4, '#503018')
  box(12, 9, 24, 4, base); box(9, 12, 30, 14, base); box(6, 26, 36, 14, base); box(9, 40, 30, 4, base); box(14, 44, 20, 2, shade)
  box(35, 13, 4, 13, shade); box(38, 26, 4, 14, shade); box(35, 40, 4, 4, shade); box(11, 13, 2, 8, light); box(8, 27, 2, 8, light)
  pair(4, 17, 5, 8, base); pair(2, 16, 3, 4, base); box(41, 19, 2, 6, shade); box(3, 22, 2, 4, GOLD)
  box(20, 25, 8, 6, shade); box(18, 28, 12, 3, shade); pair(20, 29, 2, 2, dark)
  box(22, 31, 4, 1, GOLD); box(21, 30, 1, 2, GOLD); box(26, 30, 1, 2, GOLD)
  for (let i = 0; i < 4; i++) box(31 + (i >> 1), 12 + i * 3, 1, 3, light) // 흉터
  if (mood === 'caught') { pair(12, 13, 9, 3, dark); pair(12, 17, 9, 7, W); pair(16, 19, 3, 4, K) }
  else {
    pair(11, 17, 11, 3, dark)
    if (mood === 'hit') crosses(13, 20, K, 6)
    if (mood === 'thinking') {
      box(11, 15, 9, 2, base); box(11, 14, 9, 2, dark); pair(13, 20, 8, 4, '#f0d040'); box(18, 20, 3, 4, K); box(32, 20, 3, 4, K)
    }
    if (mood === 'idle') { pair(13, 20, 8, 4, '#f0d040'); pair(17, 20, 3, 4, K) }
  }
  if (mood === 'idle') box(13, 37, 22, 2, dark)
  if (mood === 'thinking') { box(13, 38, 14, 2, dark); box(27, 36, 8, 2, dark) }
  if (mood === 'caught') { box(13, 34, 22, 9, K); box(17, 40, 14, 3, RED); box(18, 34, 12, 2, tusk) }
  if (mood === 'hit') { box(12, 35, 24, 7, K); box(17, 35, 3, 3, tusk); box(25, 35, 3, 3, tusk); box(22, 40, 3, 2, tusk) }
  pair(11, 31, 4, 8, tusk); pair(12, 29, 2, 2, tusk); pair(14, 33, 1, 6, '#b8a878')
}

function knight({ box, pair, crosses }: Brush, mood: Mood) {
  const [base, shade, light, dark, eye] = ['#a0a8b8', '#606878', '#e0e8f0', '#303848', '#60d0f0']
  const slip = mood === 'hit' ? 4 : 0
  const plume = [[22, 0, 10, 4], [26, 2, 12, 5], [32, 6, 9, 7], [37, 12, 5, 9], [39, 20, 3, 5]] as const
  plume.forEach(([x, y, w, h], i) => box(x + slip, y + slip, w, h, i % 2 ? '#a01818' : RED))
  box(16, 5, 16, 3, base); box(12, 8, 24, 4, base); box(10, 12, 28, 26, base); box(13, 38, 22, 5, base); box(18, 43, 12, 3, shade)
  box(33, 9, 3, 4, shade); box(34, 12, 4, 26, shade); box(31, 38, 4, 5, shade); box(12, 13, 2, 20, light); box(17, 6, 4, 2, light)
  box(23, 5, 2, 12, GOLD); pair(8, 18, 3, 8, GOLD); box(38, 20, 2, 6, '#a08020')
  if (mood === 'caught') {
    // 면갑을 들어 올린다.
    box(10, 8, 28, 7, light); box(10, 14, 28, 2, shade)
    for (let x = 14; x < 34; x += 4) box(x, 10, 2, 3, dark)
    box(13, 17, 22, 19, '#f0b888'); box(32, 17, 3, 19, '#b87850'); pair(14, 19, 8, 8, W); pair(18, 21, 3, 4, K); pair(15, 17, 6, 1, '#583010')
    box(22, 26, 4, 3, '#b87850'); box(19, 30, 10, 5, K); box(21, 33, 6, 2, RED)
    return
  }
  box(11, 17, 26, 8, K); box(23, 17, 2, 21, GOLD); box(10, 16, 28, 1, light); box(10, 25, 28, 2, shade)
  if (mood === 'idle') pair(15, 19, 6, 3, eye)
  if (mood === 'thinking') { box(17, 20, 6, 2, eye); box(30, 18, 6, 3, eye) }
  if (mood === 'hit') crosses(14, 18, eye, 6)
  for (const y of [29, 33]) for (const x of [14, 18, 28, 32]) box(x, y, 2, 3, dark)
  if (mood === 'hit') { box(12, 28, 8, 6, dark); box(13, 29, 5, 3, K); box(20, 31, 2, 1, dark); box(35, 10, 1, 5, K); box(33, 12, 3, 1, K) }
}

const WING = [
  '#', '##', '###', '####', '#####', '######', '#o#####', '#o##o###', '#o##o####', '#o##o##o###', '#o##o##o###', '#o##o##o###',
  '#o##o##o###', '##.##o##o##', '#...##.####', '....#...###', '.........##',
]

function gargoyle({ box, pair, crosses }: Brush, mood: Mood) {
  const [base, shade, light, dark, eye, tooth] = ['#8088a0', '#505870', '#b0b8d0', '#282c40', '#f87820', '#d8dce8']
  const wingTop = { idle: 6, thinking: 6, caught: 2, hit: 12 }[mood]
  WING.forEach((row, j) => [...row].forEach((dot, x) => {
    if (dot !== '.') pair(x, wingTop + j * 2, 1, 2, dot === '#' ? '#6c5890' : '#403060')
  }))
  pair(9, 3, 4, 8, light); pair(7, 0, 4, 5, light); pair(11, 9, 5, 4, shade)
  box(14, 8, 20, 4, base); box(11, 12, 26, 18, base); box(13, 30, 22, 8, base); box(17, 38, 14, 5, base); box(20, 43, 8, 2, shade)
  box(33, 13, 4, 17, shade); box(31, 30, 4, 8, shade); box(27, 38, 4, 5, shade); box(13, 14, 2, 10, light)
  box(20, 8, 8, 3, shade); box(22, 11, 4, 2, shade)
  if (mood === 'caught') { pair(13, 14, 9, 2, dark); pair(14, 17, 8, 8, eye); pair(17, 19, 2, 4, W) }
  else {
    pair(12, 16, 10, 3, dark)
    if (mood === 'idle') { pair(14, 19, 7, 3, eye); pair(17, 19, 2, 2, GOLD) }
    if (mood === 'thinking') {
      box(12, 14, 10, 2, dark); box(12, 16, 10, 2, base); box(14, 18, 7, 4, eye); box(27, 20, 7, 2, eye)
      box(18, 18, 2, 3, GOLD); box(31, 20, 2, 2, GOLD)
    }
    if (mood === 'hit') crosses(14, 19, eye, 6)
  }
  box(21, 24, 6, 4, shade); pair(21, 27, 2, 2, dark)
  if (mood === 'caught' || mood === 'hit') { box(13, 30, 22, 13, base); box(32, 30, 3, 13, shade); box(17, 43, 14, 2, shade) }
  if (mood === 'idle') { box(15, 33, 18, 2, dark); pair(17, 35, 2, 3, tooth) }
  if (mood === 'thinking') { box(18, 34, 14, 2, dark); box(29, 32, 3, 2, dark); box(19, 36, 2, 3, tooth) }
  if (mood === 'caught') { box(16, 31, 16, 10, MOUTH); pair(17, 31, 2, 4, tooth); pair(20, 38, 2, 3, tooth); box(21, 35, 6, 3, eye) }
  if (mood === 'hit') { box(16, 32, 16, 7, MOUTH); box(17, 32, 2, 3, tooth); box(26, 36, 2, 3, tooth) }
  for (const [x, y, w, h] of [[30, 12, 1, 3], [29, 15, 1, 2], [16, 26, 1, 3], [17, 29, 1, 2]] as const) box(x, y, w, h, dark)
  if (mood === 'hit') {
    for (const [x, y, w, h] of [[22, 12, 1, 4], [23, 15, 2, 1], [25, 16, 1, 4], [33, 26, 1, 6], [31, 28, 2, 1]] as const) box(x, y, w, h, dark)
    box(8, 0, 5, 4, K); box(4, 42, 3, 3, base); box(41, 43, 4, 2, shade); box(9, 45, 2, 2, light)
  }
}

function vampire(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade, eye] = ['#c8c0d8', '#807898', '#e83040']
  const cape = mood === 'caught' ? 24 : 30 // 놀라면 망토 깃이 선다
  pair(2, cape, 10, 48 - cape, '#901828'); pair(5, cape + 4, 8, 44 - cape, '#501018')
  head(brush, base, shade, '#ece8f4')
  box(10, 5, 28, 8, DARK); pair(8, 9, 5, 14, DARK); box(21, 13, 6, 5, DARK); box(13, 6, 8, 1, '#505068'); pair(6, 20, 3, 7, base)
  if (mood === 'idle') { pair(13, 18, 8, 2, DARK); pair(14, 21, 7, 4, eye); box(17, 21, 3, 4, K); box(29, 21, 3, 4, K) }
  if (mood === 'thinking') {
    box(13, 19, 8, 2, DARK); box(27, 15, 8, 2, DARK); box(14, 22, 7, 3, eye); box(27, 20, 7, 5, eye); box(18, 22, 3, 3, K); box(31, 20, 3, 5, K)
  }
  if (mood === 'caught') { pair(13, 15, 8, 2, DARK); pair(13, 18, 9, 8, eye); pair(17, 20, 2, 4, K) }
  if (mood === 'hit') {
    crosses(14, 19, eye, 6)
    box(19, 10, 3, 9, DARK); box(27, 11, 2, 6, DARK) // 흐트러진 머리
  }
  box(23, 26, 3, 5, shade); box(21, 30, 6, 2, shade)
  if (mood === 'idle') { box(16, 36, 16, 2, '#601020'); pair(18, 38, 2, 4, W) }
  if (mood === 'thinking') { box(18, 37, 13, 2, '#601020'); box(29, 35, 4, 2, '#601020'); box(20, 39, 2, 3, W) }
  if (mood === 'caught') { box(15, 34, 18, 9, MOUTH); pair(17, 34, 2, 5, W); box(20, 40, 8, 3, eye) }
  if (mood === 'hit') { box(16, 35, 16, 6, MOUTH); box(18, 35, 2, 4, W); box(27, 39, 2, 2, W) }
  box(21, 45, 6, 3, GOLD)
}

function witch(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade, hat] = ['#e8c098', '#a87850', '#6830a0']
  const flare = mood === 'caught' ? 2 : 0 // 놀라면 머리카락이 뻗친다
  pair(6 - flare, 18, 7 + flare, 26, '#e07820'); pair(8 - flare, 22, 2, 20, '#a04810')
  head(brush, base, shade, '#f8e0c0', 12, 24, 14, 28)
  for (let i = 0; i < 7; i++) {
    const tip = mood === 'hit' ? Math.max(0, 8 - i * 2) : i < 3 ? 3 : 0 // 맞으면 모자 끝이 꺾인다
    box(20 - i * 2 + tip, i * 2, 8 + i * 3, 2, hat)
  }
  box(3, 14, 42, 3, hat); box(3, 17, 42, 1, '#381860'); box(12, 11, 24, 3, LIME)
  if (mood === 'hit') crosses(15, 20, K, 6)
  else if (mood === 'caught') { box(13, 18, 10, 9, W); box(26, 18, 10, 9, W); box(17, 21, 3, 4, K); box(30, 21, 2, 3, K) }
  else {
    box(14, 19, 9, 7, W); box(26, 20, 7, 5, W)
    if (mood === 'idle') { box(18, 21, 3, 4, K); box(29, 21, 2, 3, K) }
    if (mood === 'thinking') { box(14, 19, 9, 3, shade); box(15, 22, 3, 4, K); box(31, 20, 2, 3, K); box(26, 18, 7, 1, K) }
  }
  box(22, 25, 5, 8, shade); box(23, 32, 5, 2, shade); box(27, 29, 2, 2, LIME)
  if (mood === 'idle') { box(17, 37, 12, 2, K); box(28, 35, 3, 2, K); box(20, 37, 2, 2, W) }
  if (mood === 'thinking') { box(18, 37, 5, 2, K); box(23, 36, 4, 2, K); box(27, 37, 4, 2, K) }
  if (mood === 'caught') { box(17, 35, 14, 7, K); box(20, 35, 2, 2, W); box(20, 39, 8, 3, RED) }
  if (mood === 'hit') { box(17, 36, 14, 5, K); box(20, 36, 2, 2, W); box(26, 39, 2, 2, W) }
}

function skeleton(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade] = ['#e8e4d0', '#a8a088']
  head(brush, base, shade, W, 10, 28, 8, 26)
  const jaw = { idle: 0, thinking: 0, caught: 3, hit: 2 }[mood] // 턱뼈가 덜컥 빠진다
  const slide = mood === 'hit' ? 3 : 0
  box(14 + slide, 33 + jaw, 20, 12, base); box(30 + slide, 33 + jaw, 4, 12, shade)
  const lift = mood === 'caught' ? -3 : 0 // 투구가 들썩인다
  const tilt = mood === 'hit' ? 2 : 0
  box(12 + tilt, 4 + lift, 24, 8, '#787c88'); box(9 + tilt, 11 + lift, 30, 3, '#50545c'); box(22 + tilt, 2 + lift, 4, 12, GOLD); box(15 + tilt, 5 + lift, 5, 2, W)
  if (mood === 'hit') crosses(14, 19, K, 7)
  else {
    pair(13, mood === 'caught' ? 17 : 19, 8, mood === 'caught' ? 10 : 8, K)
    if (mood === 'idle') pair(16, 22, 3, 3, RED)
    if (mood === 'thinking') { box(18, 23, 3, 3, RED); box(32, 20, 3, 3, RED); pair(13, 19, 8, 1, shade) }
    if (mood === 'caught') { pair(15, 20, 5, 5, RED); pair(17, 22, 1, 1, W) }
  }
  box(22, 28, 4, 4, K)
  if (mood === 'thinking') { box(15, 38, 18, 3, K); for (let x = 16; x < 32; x += 4) box(x, 38, 3, 3, W); box(15, 40, 8, 1, K) }
  else {
    box(15 + slide, 36, 18, 7 + jaw, K)
    for (let x = 16; x < 32; x += 4) {
      const missing = mood === 'hit' && x === 20
      if (!missing) box(x + slide, 36, 3, 3, W)
      box(x + slide, 40 + jaw, 3, 3, W)
    }
  }
  box(33, 14, 1, 6, K); box(31, 18, 2, 1, K)
  if (mood === 'hit') { box(14, 13, 1, 4, K); box(15, 16, 3, 1, K) }
}

function slime({ box, pair, crosses }: Brush, mood: Mood) {
  const [base, shade, light, beard] = ['#38b0c0', '#187888', '#98e8f0', '#583010']
  // 맞으면 납작해지고 놀라면 왕관이 튀어 오른다.
  const rows = [[18, 12], [13, 22], [10, 28], [8, 32], [6, 36], [5, 38], [4, 40], [3, 42], [3, 42]] as const
  rows.forEach(([x, w], i) => {
    const wide = mood === 'hit' ? 3 : 0
    box(Math.max(0, x - wide), 10 + i * 4 + (mood === 'hit' && i === 0 ? 2 : 0), Math.min(48, w + wide * 2), 4, base)
  })
  pair(6, 45, 6, 3, base); box(37, 26, 5, 18, shade); box(31, 18, 4, 5, shade); box(13, 17, 4, 5, W)
  const crown = { idle: 3, thinking: 3, caught: 0, hit: 6 }[mood]
  const tilt = mood === 'hit' ? 4 : 0
  box(15 + tilt, crown + 3, 18, 4, GOLD)
  for (const x of [15, 22, 29]) box(x + tilt, crown, x === 22 ? 4 : 3, 4, GOLD)
  box(30 + tilt, crown, 3, 4, GOLD); box(23 + tilt, crown + 4, 2, 2, RED)
  if (mood === 'idle') { box(12, 24, 2, 4, W); box(14, 24, 8, 7, W); box(18, 26, 3, 4, K); box(28, 23, 6, 9, '#f0d040'); box(30, 25, 2, 6, K) }
  if (mood === 'thinking') { box(13, 26, 9, 5, W); box(13, 26, 3, 5, K); box(28, 22, 6, 10, '#f0d040'); box(28, 25, 2, 6, K); box(27, 20, 8, 1, shade) }
  if (mood === 'caught') { box(11, 21, 11, 11, W); box(15, 25, 3, 4, K); box(26, 20, 10, 12, '#f0d040'); box(30, 23, 2, 7, K) }
  if (mood === 'hit') crosses(13, 24, K, 7)
  // 남에게서 얻은 수염. 맞으면 한쪽이 떨어진다.
  box(13, 34, 11, 3, beard); box(11, 32, 3, 3, beard)
  box(24, mood === 'hit' ? 36 : 34, 11, 3, beard); box(34, mood === 'hit' ? 38 : 32, 3, 3, beard)
  if (mood === 'idle') box(18, 39, 12, 2, K)
  if (mood === 'thinking') { box(18, 40, 7, 2, K); box(25, 39, 5, 2, K) }
  if (mood === 'caught') { box(19, 38, 10, 6, K); box(21, 42, 6, 2, RED) }
  if (mood === 'hit') { box(17, 41, 4, 2, K); box(21, 40, 4, 2, K); box(25, 41, 4, 2, K) }
  pair(9, 40, 3, 2, light)
}

function lich(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade] = ['#98b8a8', '#587868']
  pair(2, 20, 10, 28, '#482068'); pair(6, 14, 6, 30, '#482068'); pair(5, 24, 2, 24, '#281040')
  head(brush, base, shade, '#d0e8d8', 11, 26, 14, 22)
  const jaw = mood === 'caught' ? 3 : mood === 'hit' ? 2 : 0
  box(15, 35, 18, 9 + jaw, base)
  const slip = mood === 'hit' ? 3 : 0 // 왕관이 미끄러진다
  box(11 + slip, 9 + slip, 26, 6, GOLD); pair(11, 2 + slip, 4, 8, GOLD); pair(18, 4 + slip, 3, 6, GOLD); box(22 + slip, slip, 4, 10, GOLD)
  box(11 + slip, 14 + slip, 26, 1, '#a07818'); box(23 + slip, 10 + slip, 2, 3, RED); pair(15, 11 + slip, 2, 2, LIME)
  if (mood === 'hit') crosses(14, 21, K, 7)
  else {
    pair(14, mood === 'caught' ? 18 : 20, 8, mood === 'caught' ? 11 : 8, K)
    if (mood === 'idle') { pair(16, 22, 4, 5, LIME); pair(17, 18, 2, 4, LIME) }
    if (mood === 'thinking') { box(14, 24, 4, 3, LIME); box(26, 24, 4, 3, LIME); box(15, 20, 1, 4, LIME); box(27, 20, 1, 4, LIME) }
    if (mood === 'caught') { pair(15, 21, 6, 7, LIME); pair(17, 15, 2, 6, LIME); pair(17, 24, 2, 2, W) }
  }
  box(22, 29, 4, 4, K)
  if (mood === 'thinking') { box(16, 38, 16, 2, K); for (let x = 17; x < 31; x += 4) box(x, 38, 2, 2, W) }
  else {
    box(16, 37, 16, 4 + jaw, K)
    for (let x = 17; x < 31; x += 4) {
      if (mood !== 'hit' || x !== 21) box(x, 37, 2, mood === 'idle' ? 4 : 2, W)
      if (mood !== 'idle') box(x, 39 + jaw, 2, 2, W)
    }
  }
  if (mood === 'hit') { box(31, 18, 1, 5, shade); box(29, 31, 3, 1, K); box(31, 32, 1, 3, K) }
}

export const opponents: Record<OpponentId, Record<Mood, Pix>> = {
  coward: portrait(goblin),
  bluffer: portrait(jester),
  charger: portrait(orc),
  honest: portrait(knight),
  rock: portrait(gargoyle),
  ambusher: portrait(vampire),
  fickle: portrait(witch),
  avenger: portrait(skeleton),
  mimic: portrait(slime),
  ruler: portrait(lich),
}
