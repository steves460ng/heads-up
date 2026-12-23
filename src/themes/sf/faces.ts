import type { OpponentId } from '../../core/config.ts'
import type { Mood, Pix } from '../types.ts'
import { DARK, eyes, GOLD, GRAY, head, K, LIME, MOUTH, nose, portrait, RED, W, type Brush } from '../common/paint.ts'

/** 평소 얼굴은 docs/art/source/cast.py의 좌표를 옮기고, 나머지 표정 셋을 더했다. */

function cleaner(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const eye = '#50e0f0'
  // 안테나가 놀라면 솟고 맞으면 꺾인다.
  if (mood === 'hit') { box(23, 6, 2, 4, GRAY); box(25, 5, 5, 2, GRAY); box(30, 4, 6, 4, '#702020') }
  else { box(23, 2, 2, 8, GRAY); box(21, 0, 6, 4, mood === 'thinking' ? GOLD : RED) }
  if (mood === 'caught') { box(16, 1, 3, 1, GOLD); box(29, 1, 3, 1, GOLD); box(17, 4, 2, 1, GOLD); box(29, 4, 2, 1, GOLD) }
  head(brush, '#e0e4ec', '#9098a8', W, 7, 34, 10, 32)
  box(11, 17, 26, 13, DARK); box(13, 19, 22, 9, '#103848')
  if (mood === 'idle') { pair(16, 20, 5, 6, eye); pair(16, 20, 2, 2, W) }
  if (mood === 'thinking') { box(14, 22, 5, 4, eye); box(26, 22, 5, 4, eye); for (const x of [20, 23, 32]) box(x, 25, 1, 1, eye) }
  if (mood === 'caught') { pair(14, 19, 8, 9, eye); pair(17, 22, 2, 3, DARK) }
  if (mood === 'hit') crosses(15, 20, eye, 6)
  box(12, 34, 24, 3, '#2c9c94')
  for (let x = 12, i = 0; x < 36; x += 3, i++) {
    // 맞으면 빗자루 털이 빠진다.
    if (mood !== 'hit' || ![1, 2, 5].includes(i)) box(x, 37, 2, mood === 'caught' ? 4 + (i % 2) * 4 : 6, GOLD)
  }
  if (mood === 'hit') { box(14, 46, 2, 2, GOLD); box(20, 47, 5, 1, GOLD); box(32, 45, 2, 3, GOLD) }
  pair(3, 22, 4, 8, '#9098a8'); box(31, 12, 5, 2, mood === 'caught' || mood === 'hit' ? RED : LIME)
}

function smuggler(brush: Brush, mood: Mood) {
  const { box, pair } = brush
  const [base, shade, hair] = ['#d89868', '#985830', '#583010']
  pair(3, 40, 14, 8, '#784820'); head(brush, base, shade, '#f0c098')
  box(9, 5, 30, 8, hair); box(7, 9, 5, 14, hair); box(36, 9, 4, 10, '#381c08'); box(15, 3, 8, 3, hair); box(28, 3, 9, 3, hair)
  // 고글이 놀라면 튀어 오르고 맞으면 비뚤어진다.
  const up = mood === 'caught' ? -4 : 0
  const tilt = mood === 'hit' ? 3 : 0
  box(9, 12 + up, 30, 3, '#383838')
  for (const [x, y] of [[12, 10 + up + tilt], [26, 10 + up - tilt]] as const) {
    box(x, y, 10, 7, GOLD); box(x + 2, y + 1, 6, 5, '#4090c0'); box(x + 2, y + 1, 2, 2, W)
  }
  eyes(brush, mood, shade)
  if (mood === 'thinking') { box(14, 19, 7, 1, '#381c08'); box(27, 17, 7, 1, '#381c08') } else if (mood === 'idle') pair(14, 19, 7, 1, '#381c08')
  nose(brush, shade); box(13, 33, 22, 9, '#a86840')
  if (mood === 'idle') { box(18, 35, 11, 2, K); box(28, 33, 5, 2, K); box(24, 35, 3, 2, GOLD) }
  if (mood === 'thinking') { box(19, 36, 10, 2, K); box(22, 36, 3, 2, GOLD); box(36, 28, 2, 4, '#80c8f0') }
  if (mood === 'caught') { box(16, 33, 16, 8, K); box(18, 33, 12, 2, W); box(24, 33, 3, 2, GOLD); box(20, 38, 8, 3, RED) }
  if (mood === 'hit') { box(16, 34, 16, 6, K); box(18, 34, 5, 2, W); box(27, 34, 3, 2, W); box(36, 44, 3, 3, GOLD) }
}

function android({ box, pair, crosses, ...rest }: Brush, mood: Mood) {
  const [base, dark, light, plate] = ['#a82828', '#601418', '#e06050', '#606470']
  pair(2, 26, 8, 20, '#602020'); pair(3, 28, 5, 4, mood === 'caught' ? '#ff4030' : GOLD)
  head({ box, pair, crosses, ...rest }, base, dark, light, 9, 30, 8, 34)
  box(20, 3, 8, 10, dark); box(22, 1, 4, 14, GRAY); box(9, 18, 30, 8, DARK)
  if (mood === 'idle') { box(12, 20, 24, 4, '#ff4030'); box(20, 20, 5, 4, W) }
  if (mood === 'thinking') { box(12, 21, 24, 2, '#802018'); box(12, 20, 5, 4, '#ff4030'); box(13, 21, 2, 2, W) }
  if (mood === 'caught') { box(9, 16, 30, 12, DARK); box(11, 17, 26, 10, '#ff4030'); box(17, 19, 14, 6, W); pair(13, 1, 4, 6, '#f87820'); pair(14, 0, 2, 4, GOLD) }
  if (mood === 'hit') { crosses(14, 19, '#ff4030', 6); box(23, 18, 1, 8, light) }
  box(13, 30, 22, 13, plate)
  if (mood === 'hit') {
    box(15, 32, 18, 2, DARK); box(15, 36, 10, 2, DARK); box(26, 37, 8, 2, DARK); box(15, 40, 6, 2, DARK); box(24, 41, 9, 2, DARK)
    for (const [x, y] of [[40, 16], [43, 12], [41, 9], [5, 20]] as const) box(x, y, 2, 2, GOLD)
    box(30, 9, 1, 5, K); box(31, 13, 3, 1, K)
  } else for (const y of [32, 36, 40]) box(15, y, 18, 2, mood === 'caught' ? '#f87820' : DARK)
  pair(11, 12, 6, 2, light)
}

function lawman({ box, pair, crosses }: Brush, mood: Mood) {
  const eye = mood === 'caught' ? '#ff5040' : '#60e0ff'
  box(5, 14, 38, 29, '#3058a8'); box(39, 14, 4, 29, '#183068'); box(9, 18, 30, 20, '#081830')
  if (mood === 'idle') { pair(14, 22, 5, 6, eye); box(16, 32, 16, 2, eye) }
  if (mood === 'thinking') { pair(14, 24, 5, 3, eye); for (const x of [18, 23, 28]) box(x, 32, 2, 2, eye) }
  if (mood === 'caught') {
    // 경고 표시
    box(9, 18, 30, 2, eye); box(9, 36, 30, 2, eye); pair(13, 22, 7, 2, eye); pair(15, 24, 5, 5, eye); box(17, 32, 14, 2, eye); pair(15, 33, 2, 2, eye)
  }
  if (mood === 'hit') { crosses(14, 21, eye, 6); box(9, 30, 30, 1, '#3058a8'); for (const x of [15, 21, 27]) { box(x, 33, 3, 1, eye); box(x + 3, 34, 3, 1, eye) } }
  box(20, 43, 8, 3, GRAY); box(12, 46, 24, 2, GRAY)
  // 놀라면 모자가 들리고 맞으면 옆으로 밀린다.
  const lift = mood === 'caught' ? -3 : 0
  const slip = mood === 'hit' ? 4 : 0
  box(12 + slip, 4 + lift, 24, 8, '#a87840'); box(3 + slip, 11 + lift, 42, 3, '#785020'); box(12 + slip, 9 + lift, 24, 2, DARK)
  box(22 + slip, 5 + lift, 4, 6, GOLD); box(20 + slip, 7 + lift, 8, 2, GOLD); pair(2, 24, 3, 8, GOLD)
  if (mood === 'hit') { box(35, 18, 1, 6, W); box(33, 23, 2, 1, W); box(32, 24, 1, 4, W) }
}

function miner({ box, pair, crosses }: Brush, mood: Mood) {
  const eye = '#f87820'
  box(3, 8, 42, 34, '#e0a818'); box(39, 8, 6, 34, '#987010'); box(5, 9, 30, 2, '#f8e070')
  for (let x = 3; x < 45; x += 8) box(x, 36, 4, 6, DARK)
  box(17, 0, 14, 8, GRAY); box(19, 2, 10, 5, { idle: '#f8f0a0', thinking: '#a89848', caught: RED, hit: '#383838' }[mood])
  if (mood === 'hit') { box(22, 2, 1, 3, W); box(23, 4, 3, 1, W); box(26, 5, 1, 2, W) }
  if (mood === 'caught') { pair(8, 13, 11, 11, DARK); pair(10, 15, 7, 7, eye); pair(12, 17, 3, 3, W) }
  else {
    pair(9, 15, 9, 8, DARK)
    if (mood === 'idle') pair(11, 18, 5, 4, eye)
    if (mood === 'thinking') { box(10, 20, 5, 2, eye); box(31, 20, 5, 2, eye) }
    if (mood === 'hit') crosses(10, 16, eye, 6)
  }
  // 드릴. 놀라면 튀어나오고 맞으면 휜다.
  const long = mood === 'caught' ? 4 : 3
  for (const [i, w] of [14, 12, 9, 6, 3].entries()) {
    const bend = mood === 'hit' ? i * 2 : 0
    const spin = mood === 'thinking' ? 1 : 0
    box(24 - (w >> 1) + bend, 22 + i * long, w, long, (i + spin) % 2 ? '#686c78' : '#b0b4c0')
  }
  if (mood === 'hit') { box(7, 27, 6, 5, '#987010'); box(8, 28, 4, 3, '#604808'); box(34, 11, 1, 5, DARK); box(32, 15, 2, 1, DARK) }
  box(2, 43, 44, 5, '#404048')
  for (let x = mood === 'thinking' ? 6 : 4; x < 44; x += 6) box(x, 44, 3, 3, GRAY)
}

function sniper({ box, pair }: Brush, mood: Mood) {
  const [base, shade] = ['#88a890', '#506858']
  box(12, 2, 24, 8, base); box(8, 6, 32, 20, base); box(12, 26, 24, 8, base); box(17, 34, 14, 8, base)
  box(36, 8, 4, 17, shade); box(32, 26, 4, 8, shade); box(28, 34, 3, 8, shade); box(11, 6, 3, 8, '#c0d8c8')
  if (mood === 'hit') { for (let i = 0; i < 7; i++) { box(12 + i, 18 + i, 2, 1, K); box(18 - i, 18 + i, 2, 1, K) } }
  else if (mood === 'thinking') { box(11, 22, 10, 4, K); box(13, 26, 8, 2, K); box(12, 22, 3, 1, W) }
  else {
    const tall = mood === 'caught' ? 3 : 0
    box(11, 17 - tall, 10, 9 + tall, K); box(13, 26, 8, 3, K); box(13, 19 - tall, 3, 2, W)
    if (mood === 'caught') box(17, 23, 2, 2, W)
  }
  // 조준경. 고민하면 조리개를 좁히고, 놀라면 넓힌다.
  const drop = mood === 'hit' ? 4 : 0
  box(27, 14 + drop, 14, 14, GRAY); box(29, 16 + drop, 10, 10, DARK); box(40, 18 + drop, 6, 3, GRAY)
  if (mood === 'idle') { box(32, 18, 4, 6, RED); box(33, 19, 2, 2, W) }
  if (mood === 'thinking') { box(33, 16, 2, 10, '#701818'); box(29, 20, 10, 2, '#701818'); box(33, 20, 2, 2, '#ff5040') }
  if (mood === 'caught') { box(30, 17, 8, 8, RED); box(32, 19, 4, 4, '#ff8070'); box(33, 19, 2, 2, W); box(44, 19, 4, 1, RED) }
  if (mood === 'hit') { box(30, 21, 1, 3, W); box(31, 24, 3, 1, W); box(34, 21, 1, 4, W); box(35, 26, 3, 1, W) }
  pair(22, 32, 1, 2, shade)
  if (mood === 'idle') box(21, 38, 6, 1, K)
  if (mood === 'thinking') box(22, 38, 3, 1, K)
  if (mood === 'caught') box(21, 36, 6, 4, MOUTH)
  if (mood === 'hit') { box(20, 37, 8, 3, MOUTH); box(20, 37, 2, 1, W) }
  box(12, 43, 24, 5, '#384858')
}

function glitch({ box }: Brush, mood: Mood) {
  const [pink, cyan, back] = ['#f040c0', '#40f0e0', '#101028']
  const cross = (x: number, y: number, c: string) => { for (let i = 0; i < 7; i++) { box(x + i, y + i, 2, 1, c); box(x + 6 - i, y + i, 2, 1, c) } }
  box(5, 6, 38, 34, '#606470'); box(39, 6, 4, 34, '#383c48'); box(8, 9, 30, 28, back); box(18, 40, 12, 4, '#383c48'); box(12, 44, 24, 3, '#606470')
  box(10, 2, 2, 5, GRAY)
  if (mood === 'hit') { box(34, 4, 2, 3, GRAY); box(36, 3, 6, 2, GRAY) } else box(34, 0, 2, 7, GRAY)
  if (mood === 'idle') {
    box(12, 15, 8, 8, pink); box(14, 17, 4, 4, W); cross(26, 15, cyan)
    const lines = [[pink, 9, 14], [cyan, 16, 20], [GOLD, 11, 9], [LIME, 24, 12], [pink, 13, 18]] as const
    lines.forEach(([c, x, w], i) => box(x, 25 + i * 2, w, 1, c))
    box(3, 18, 10, 2, cyan); box(33, 30, 13, 2, pink); box(13, 28, 20, 3, W)
    for (let x = 14; x < 32; x += 4) box(x, 28, 2, 3, back)
  }
  if (mood === 'thinking') {
    // 인격 여덟이 투표한다.
    for (let i = 0; i < 8; i++) {
      const [x, y] = [11 + (i % 4) * 6, 13 + (i >> 2) * 8]
      box(x, y, 5, 6, [pink, cyan, GOLD, LIME][(i * 3) % 4]!); box(x + 1, y + 2, 1, 2, back); box(x + 3, y + 2, 1, 2, back)
    }
    box(12, 31, 13, 3, LIME); box(25, 31, 9, 3, pink)
  }
  if (mood === 'caught') {
    box(10, 12, 11, 11, pink); box(13, 15, 5, 5, W); box(25, 12, 11, 11, cyan); box(28, 15, 5, 5, W)
    box(13, 27, 20, 8, W); box(15, 29, 16, 4, RED); box(3, 25, 9, 2, LIME); box(35, 10, 11, 2, GOLD)
  }
  if (mood === 'hit') {
    cross(12, 14, pink); cross(26, 16, cyan)
    box(8, 25, 30, 2, W); box(4, 26, 15, 1, cyan); box(28, 27, 17, 1, pink); box(8, 33, 30, 4, '#2828a0'); box(10, 34, 12, 1, W)
    box(20, 9, 1, 6, W); box(21, 14, 2, 1, W); box(23, 15, 1, 6, W)
  }
}

function hunter(brush: Brush, mood: Mood) {
  const { box, pair } = brush
  const [base, shade, metal, dim] = ['#c88860', '#885030', '#888c9c', '#50545c']
  head(brush, base, shade, '#e8b890')
  box(24, 10, 14, 26, metal); box(34, 13, 4, 24, dim); box(9, 5, 22, 8, DARK); box(7, 9, 5, 20, DARK); box(12, 6, 10, 1, '#484860')
  // 왼쪽은 사람 눈, 오른쪽은 기계 눈
  if (mood === 'hit') for (let i = 0; i < 6; i++) { box(14 + i, 20 + i, 2, 1, K); box(19 - i, 20 + i, 2, 1, K) }
  else if (mood === 'caught') { box(13, 19, 9, 9, W); box(17, 22, 2, 3, K); box(13, 16, 9, 2, DARK) }
  else {
    box(14, 21, 7, 5, W); box(mood === 'thinking' ? 14 : 17, 21, 3, 5, K); box(13, 18, 9, 2, DARK)
    if (mood === 'thinking') box(14, 20, 7, 3, shade)
  }
  box(26, 18, 10, 9, DARK)
  if (mood === 'idle') { box(29, 20, 4, 5, RED); box(30, 21, 2, 2, W) }
  if (mood === 'thinking') { box(27, 22, 8, 1, RED); box(28, 21, 2, 3, RED) }
  if (mood === 'caught') { box(25, 17, 12, 11, RED); box(27, 19, 8, 7, '#ff6050'); box(30, 21, 3, 3, W) }
  if (mood === 'hit') { box(29, 20, 3, 1, RED); box(31, 23, 3, 1, RED); box(37, 15, 2, 2, GOLD); box(40, 12, 2, 2, GOLD); box(39, 19, 2, 2, GOLD); box(28, 12, 1, 5, DARK); box(29, 16, 3, 1, DARK) }
  nose(brush, shade)
  if (mood === 'idle') { box(16, 36, 9, 2, K); box(25, 35, 8, 4, dim) }
  if (mood === 'thinking') { box(18, 37, 7, 2, K); box(25, 35, 8, 4, dim) }
  if (mood === 'caught' || mood === 'hit') { box(16, 34, 9, 7, MOUTH); box(17, 34, 8, 2, W); box(25, 34, 8, 7, dim) }
  if (mood === 'hit') box(19, 34, 3, 2, MOUTH)
  for (const x of [26, 29, 32]) box(x, 35, 1, mood === 'caught' || mood === 'hit' ? 5 : 4, DARK)
  box(25, 29, 1, 5, DARK); box(16, 14, 1, 14, '#e05040'); pair(5, 42, 12, 6, '#384058')
}

function clone(brush: Brush, mood: Mood) {
  const { box, pair } = brush
  const [base, shade, iris] = ['#e8d8d0', '#a89890', '#70a0c0']
  head(brush, base, shade, W, 11, 26, 6, 37); pair(8, 21, 3, 7, base)
  if (mood === 'idle') { pair(14, 21, 7, 5, W); pair(17, 22, 2, 3, iris) } else eyes(brush, mood, shade, 21, W, mood === 'hit' ? K : iris)
  if (mood === 'thinking') { box(14, 18, 7, 1, '#705850'); box(27, 16, 7, 1, '#705850') }
  nose(brush, shade)
  if (mood === 'idle') box(18, 36, 12, 1, '#705850')
  if (mood === 'thinking') { box(18, 36, 6, 1, '#705850'); box(24, 35, 5, 1, '#705850') }
  if (mood === 'caught') { box(20, 34, 8, 6, MOUTH); box(22, 34, 4, 1, W) }
  if (mood === 'hit') { box(18, 35, 4, 2, '#705850'); box(22, 37, 4, 2, '#705850'); box(26, 35, 4, 2, '#705850') }
  // 이마의 바코드. 맞으면 어긋난다.
  ;[15, 17, 18, 20, 23, 25, 26, 29, 31].forEach((x, i) => box(x, 10 + (mood === 'hit' && i > 4 ? 3 : 0), i % 2 ? 1 : 2, 5, K))
  if (mood === 'caught') box(12, 12, 24, 1, '#ff4030')
  box(9, 44, 30, 4, W); box(22, 44, 4, 4, RED); box(29, 30, 5, 1, iris); box(33, 27, 1, 4, iris)
}

function admiral(brush: Brush, mood: Mood) {
  const { box, pair } = brush
  const [base, shade, navy] = ['#9868c0', '#583880', '#203070']
  pair(1, 41, 15, 7, navy); pair(1, 41, 13, 2, GOLD); head(brush, base, shade, '#c8a0e8', 10, 28, 12, 31)
  const slip = mood === 'hit' ? 4 : 0 // 모자가 밀린다
  box(8 + slip, 2, 32, 9, W); box(10 + slip, 0, 28, 3, W); box(35 + slip, 3, 5, 8, '#a8b0c0'); box(9 + slip, 11, 30, 3, navy); box(7 + slip, 14, 34, 2, DARK)
  box(21 + slip, 3, 6, 7, GOLD); box(23 + slip, 5, 2, 3, RED)
  if (mood === 'hit') for (let i = 0; i < 6; i++) { box(14 + i, 20 + i, 2, 1, K); box(19 - i, 20 + i, 2, 1, K) }
  else if (mood === 'caught') { box(13, 17, 9, 2, W); box(13, 20, 9, 8, GOLD); box(17, 22, 2, 4, K) }
  else {
    box(13, mood === 'thinking' ? 20 : 19, 9, 2, W); box(14, 22, 7, 4, GOLD); box(mood === 'thinking' ? 14 : 18, 22, 2, 4, K)
  }
  // 외눈 안경. 맞으면 떨어져 줄에 매달린다.
  const fall = mood === 'hit' ? 13 : 0
  if (fall) { for (let i = 0; i < 6; i++) { box(27 + i, 20 + i, 2, 1, K); box(32 - i, 20 + i, 2, 1, K) } }
  box(26 + (fall ? 8 : 0), 18 + fall, 11, 10, GOLD); box(28 + (fall ? 8 : 0), 20 + fall, 7, 6, DARK)
  if (mood === 'idle') box(30, 21, 3, 4, '#50e0f0')
  if (mood === 'thinking') { box(28, 22, 7, 1, '#50e0f0'); box(28, 24, 4, 1, '#50e0f0') }
  if (mood === 'caught') { box(28, 20, 7, 6, '#50e0f0'); box(30, 21, 3, 4, W) }
  if (mood === 'hit') { box(37, 33, 1, 3, W); box(38, 36, 3, 1, W) }
  nose(brush, shade)
  const wide = mood === 'caught' ? 3 : 0 // 콧수염이 솟는다
  box(11, 33, 26, 4, W); pair(8, 31 - wide, 5, 4 + wide, W)
  if (mood === 'idle') box(18, 38, 12, 2, K)
  if (mood === 'thinking') { box(18, 39, 7, 2, K); box(25, 38, 5, 2, K) }
  if (mood === 'caught') { box(17, 37, 14, 6, MOUTH); box(19, 37, 10, 2, W) }
  if (mood === 'hit') { box(18, 38, 13, 4, MOUTH); box(20, 38, 3, 1, W) }
}

export const opponents: Record<OpponentId, Record<Mood, Pix>> = {
  coward: portrait(cleaner),
  bluffer: portrait(smuggler),
  charger: portrait(android),
  honest: portrait(lawman),
  rock: portrait(miner),
  ambusher: portrait(sniper),
  fickle: portrait(glitch),
  avenger: portrait(hunter),
  mimic: portrait(clone),
  ruler: portrait(admiral),
}
