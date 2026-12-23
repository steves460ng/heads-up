import type { OpponentId } from '../../core/config.ts'
import type { Mood, Pix } from '../types.ts'
import { DARK, eyes, GOLD, GRAY, head, K, LIME, MOUTH, nose, portrait, RED, W, type Brush } from '../common/paint.ts'

/** 평소 얼굴은 docs/art/source/cast.py의 좌표를 옮기고, 나머지 표정 셋을 더했다. */

function ratfolk(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade, pink] = ['#888078', '#504840', '#e098a0']
  const ear = { idle: 0, thinking: 0, caught: -5, hit: 7 }[mood] // 놀라면 귀가 서고 맞으면 처진다
  pair(2, 8 + ear, 13, 13, base); pair(5, 11 + ear, 7, 7, pink)
  head(brush, base, shade, '#b8b0a8', 11, 26, 12, 24); box(16, 34, 16, 7, base)
  const tilt = mood === 'hit' ? 5 : 0
  const pop = mood === 'caught' ? -3 : 0
  box(17 + tilt, 3 + pop, 14, 11, '#a8acb8'); box(27 + tilt, 3 + pop, 4, 11, '#686c78'); box(17 + tilt, 6 + pop, 14, 3, RED)
  if (mood === 'idle') { pair(14, 20, 7, 6, K); pair(16, 21, 2, 2, W) }
  if (mood === 'thinking') { pair(14, 22, 7, 3, K); box(14, 22, 2, 1, W); box(27, 22, 2, 1, W); box(36, 15, 2, 4, '#80c8f0') }
  if (mood === 'caught') { pair(13, 17, 9, 10, K); pair(15, 19, 3, 3, W); pair(19, 24, 1, 1, W) }
  if (mood === 'hit') crosses(14, 19, K, 6)
  box(21, 28, 6, 4, pink)
  const teeth = mood === 'caught' ? 4 : 7
  if (mood === 'caught' || mood === 'hit') box(18, 34, 12, 8, MOUTH)
  else box(mood === 'thinking' ? 22 : 20, 36, mood === 'thinking' ? 6 : 8, 2, K)
  const top = mood === 'caught' || mood === 'hit' ? 34 : 37
  box(21, top, 3, teeth, W); if (mood === 'hit') box(35, 43, 3, 4, W); else box(25, top, 3, teeth, W)
  const wave = { idle: 0, thinking: 1, caught: -3, hit: 3 }[mood]
  pair(5, 30 + wave, 9, 1, GRAY); pair(6, 34 + wave, 8, 1, GRAY); pair(8, 43, 10, 5, '#584838')
}

function quack(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade, hat, hair] = ['#e0a880', '#a06840', '#383050', '#402010']
  head(brush, base, shade, '#f8d0b0', 10, 28, 14, 29)
  const lift = mood === 'caught' ? -3 : 0
  const slip = mood === 'hit' ? 4 : 0
  box(12 + slip, lift, 24, 12, hat); box(6 + slip, 12 + lift, 36, 3, hat); box(12 + slip, 8 + lift, 24, 3, GOLD)
  box(28 + slip, 2, 6, 5, '#905830'); box(29 + slip, 3, 1, 1, W); box(32 + slip, 5, 1, 1, W)
  pair(12, 19, 10, 9, GOLD); box(22, 22, 4, 2, GOLD)
  if (mood === 'hit') { pair(14, 21, 6, 5, '#385040'); crosses(14, 21, W, 5); box(36, 26, 2, 4, GOLD) }
  else {
    pair(14, 21, 6, 5, '#58c868')
    if (mood === 'idle') pair(14, 21, 2, 2, W)
    if (mood === 'thinking') { pair(14, 21, 6, 2, '#286838'); box(14, 23, 2, 2, K); box(28, 23, 2, 2, K) }
    if (mood === 'caught') { pair(13, 20, 8, 7, W); pair(16, 22, 2, 3, K) }
  }
  nose(brush, shade, 27)
  // 말아 올린 콧수염
  box(13, 33, 22, 2, hair)
  if (mood === 'hit') pair(8, 34, 5, 3, hair)
  else { const up = mood === 'caught' ? 3 : 0; pair(9, 30 - up, 4, 3 + up, hair); pair(8, 28 - up, 2, 3, hair) }
  if (mood === 'idle') { box(16, 36, 16, 5, K); box(17, 36, 14, 3, W); box(26, 36, 3, 3, GOLD) }
  if (mood === 'thinking') { box(18, 38, 9, 2, K); box(27, 36, 4, 2, K) }
  if (mood === 'caught') { box(17, 35, 14, 8, K); box(19, 35, 10, 2, W); box(25, 35, 3, 2, GOLD); box(20, 40, 8, 3, RED) }
  if (mood === 'hit') { box(16, 36, 16, 5, K); box(17, 36, 4, 2, W); box(27, 36, 3, 2, W); box(23, 39, 3, 2, W) }
  box(19, 45, 10, 3, RED)
}

function biker(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade] = ['#c89068', '#885038']
  head(brush, base, shade, '#e8b890', 10, 28, 11, 30)
  // 머리털이 화나면 타오르고 맞으면 눕는다.
  for (const [i, h] of [5, 8, 11, 8, 5].entries()) {
    const color = i % 2 ? '#f07020' : RED
    const x = 16 + i * 3 + (i > 2 ? 1 : 0)
    if (mood === 'hit') box(x + 3 + i, 12 - Math.ceil(h / 2), 5, Math.ceil(h / 2), color)
    else { box(x, 12 - h, 4, h, color); if (mood === 'caught') box(x + (i % 2), 12 - Math.ceil(h / 2), 2, Math.ceil(h / 2), GOLD) }
  }
  if (mood === 'hit') { pair(12, 17, 10, 10, W); crosses(13, 19, K, 6) }
  if (mood === 'idle') { pair(12, 17, 10, 10, W); pair(14, 19, 6, 6, K); pair(16, 21, 3, 3, RED) }
  if (mood === 'thinking') { pair(12, 21, 10, 5, W); box(12, 21, 5, 5, K); box(26, 21, 5, 5, K); box(13, 22, 3, 3, RED); box(27, 22, 3, 3, RED) }
  if (mood === 'caught') { pair(11, 16, 11, 12, W); pair(15, 20, 4, 4, RED); pair(16, 21, 2, 2, K); pair(11, 25, 3, 1, RED) }
  if (mood === 'thinking') { box(11, 18, 13, 3, DARK); box(24, 16, 13, 3, DARK) } else box(11, mood === 'caught' ? 13 : 15, 26, 2, DARK)
  nose(brush, shade); box(10, 33, 28, 10, '#402818')
  if (mood === 'thinking') { box(17, 37, 14, 2, K); box(18, 37, 3, 1, W) }
  else {
    const tall = mood === 'idle' ? 4 : 7
    box(15, 35, 18, tall, K)
    for (let x = 16, i = 0; x < 32; x += 4, i++) {
      if (mood !== 'hit' || i !== 1) box(x, 35, 3, 2, W)
      if (mood !== 'idle') box(x, 40, 3, 2, W)
    }
  }
  box(8, 44, 32, 4, DARK)
  for (let x = 9; x < 40; x += 5) box(x, 42, 2, 4, '#c0c4d0')
}

function soldier(brush: Brush, mood: Mood) {
  const { box, pair } = brush
  const [base, shade, green] = ['#b87850', '#784828', '#607040']
  head(brush, base, shade, '#d8a078', 11, 26, 12, 31)
  const y = mood === 'caught' ? -2 : mood === 'hit' ? 4 : 0 // 맞으면 철모가 내려온다
  pair(11, 17, 2, 20, '#303820')
  if (mood !== 'hit') {
    if (mood === 'thinking') { box(14, 18, 8, 2, '#403020'); box(26, 20, 8, 2, '#403020') } else pair(14, mood === 'caught' ? 17 : 20, 8, 2, '#403020')
  }
  eyes(brush, mood, shade, 22)
  box(10, 4 + y, 28, 10, green); box(7, 13 + y, 34, 4, '#485430'); box(14, 2 + y, 20, 3, green); box(13, 6 + y, 6, 3, '#88985c'); box(27, 8 + y, 7, 4, '#384024')
  if (mood === 'hit') { box(22, 6, 1, 5, K); box(23, 10, 3, 1, K); box(25, 11, 1, 4, K) }
  nose(brush, shade, 27); box(13, 35, 22, 8, '#907058')
  // 반창고. 맞으면 한쪽이 떨어진다.
  box(28, 29, 8, 2, W); if (mood === 'hit') box(36, 30, 2, 4, W); else box(31, 27, 2, 6, W)
  if (mood === 'idle') box(17, 37, 14, 2, K)
  if (mood === 'thinking') { box(18, 38, 12, 1, K); box(18, 37, 2, 1, K) }
  if (mood === 'caught') { box(17, 35, 14, 7, K); box(19, 35, 10, 2, W); box(20, 40, 8, 2, RED) }
  if (mood === 'hit') { box(17, 36, 14, 5, K); box(18, 37, 12, 3, W); for (const x of [20, 23, 26]) box(x, 37, 1, 3, K) }
  box(21, 45, 6, 3, '#c0c4d0')
}

function gatekeeper(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade, frame, glass] = ['#e8c020', '#a08010', '#384048', '#88b0b0']
  head(brush, base, shade, '#f8e880', 5, 38, 3, 42); box(10, 12, 28, 18, frame); box(12, 14, 24, 14, mood === 'caught' ? '#c86858' : glass)
  if (mood === 'idle') { pair(16, 18, 5, 5, W); pair(18, 19, 2, 3, K); pair(15, 16, 7, 1, frame) }
  if (mood === 'thinking') {
    // 유리에 김이 서린다.
    pair(16, 20, 5, 3, W); box(16, 20, 2, 3, K); box(27, 20, 2, 3, K); pair(15, 18, 7, 1, frame); box(12, 25, 24, 3, '#c0d8d8'); box(18, 24, 12, 1, '#c0d8d8')
  }
  if (mood === 'caught') { pair(14, 16, 8, 9, W); pair(17, 19, 2, 3, K); box(20, 0, 8, 3, RED); pair(14, 0, 4, 1, GOLD) }
  if (mood === 'hit') { crosses(15, 18, K, 6); box(26, 14, 1, 5, W); box(27, 18, 3, 1, W); box(29, 19, 1, 6, W); box(23, 18, 3, 1, W); box(22, 19, 1, 4, W) }
  box(13, 15, 4, 2, W); if (mood === 'idle') box(31, 24, 4, 2, '#507878')
  box(17, 32, 14, 12, GRAY); box(19, 34, 10, 8, DARK)
  for (const x of [20, 23, 26]) box(x, 35, 2, mood === 'thinking' ? 3 : 6, mood === 'caught' ? RED : GRAY)
  pair(8, 33, 6, 6, DARK); pair(9, 34, 4, 4, mood === 'caught' ? RED : GOLD); pair(1, 44, 12, 4, base)
  if (mood === 'hit') { for (const [x, y] of [[31, 40], [35, 42], [38, 38], [41, 35]] as const) box(x, y, 3, 2, W); box(7, 22, 1, 5, K); box(6, 26, 1, 4, K) }
}

function nomad(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [cloth, dim, light, skin] = ['#c8a068', '#b89058', '#d8b880', '#a87048']
  const brim = { idle: 0, thinking: 2, caught: -4, hit: 1 }[mood] // 고민하면 챙을 누르고 놀라면 들춘다
  box(11, 14, 26, 13, skin); box(33, 14, 4, 13, '#684020')
  if (mood === 'idle') { pair(14, 21, 8, 3, W); box(18, 21, 2, 3, K); box(29, 21, 2, 3, K); pair(13, 19, 9, 1, K) }
  if (mood === 'thinking') { pair(14, 23, 8, 2, W); box(14, 23, 2, 2, K); box(26, 23, 2, 2, K) }
  if (mood === 'caught') { pair(14, 18, 8, 7, W); pair(17, 20, 2, 3, K); pair(13, 16, 9, 1, K) }
  if (mood === 'hit') crosses(14, 20, K, 5)
  box(10, 4 + brim, 28, 11, cloth); box(6, 14 + brim, 36, 4, '#a07840'); box(3, 17 + brim, 42, 2, '#705020')
  box(12, 8 + brim, 24, 3, RED); box(35, 10 + brim, 7, 2, RED)
  if (mood === 'caught') { box(41, 5, 5, 2, RED); box(44, 3, 4, 2, RED) } else box(39, 12 + brim, 4, 5, RED)
  // 얼굴을 감은 천. 맞으면 풀린다.
  for (let i = 0; i < 6; i++) box(9 - (i % 2), 26 + i * 3, 30 + (i % 2) * 2, 3, i % 2 ? light : dim)
  box(34, 26, 5, 18, '#886838'); box(4, 40, 40, 8, dim); box(9, 42, 14, 2, light)
  if (mood === 'hit') { box(14, 27, 20, 9, skin); box(18, 30, 12, 4, MOUTH); box(20, 30, 3, 2, W); box(3, 27, 7, 3, light); box(1, 29, 4, 7, light); box(34, 27, 4, 3, light) }
  if (mood === 'caught') for (const [x, y] of [[2, 28], [4, 34], [43, 30], [45, 24], [41, 36]] as const) box(x, y, 2, 1, light)
}

function mutant({ box, pair }: Brush, mood: Mood) {
  const [base, shade, light, eye] = ['#d07890', '#884860', '#f0a8b8', '#c8f060']
  box(12, 8, 22, 36, base); box(7, 14, 34, 22, base); box(28, 4, 10, 12, base); box(5, 26, 8, 12, base)
  box(37, 14, 4, 22, shade); box(30, 38, 6, 6, shade); box(10, 16, 3, 7, light); box(31, 5, 3, 3, light)
  if (mood === 'idle') { box(12, 20, 9, 8, eye); box(16, 22, 3, 5, K); box(28, 21, 8, 7, eye); box(30, 23, 3, 4, K); box(19, 9, 10, 9, eye); box(23, 11, 3, 5, K) }
  if (mood === 'thinking') {
    // 세 눈이 저마다 다른 곳을 본다. 하나는 감았다.
    box(12, 20, 9, 8, eye); box(12, 23, 3, 5, K); box(28, 24, 8, 2, shade); box(19, 9, 10, 9, eye); box(25, 9, 3, 5, K)
  }
  if (mood === 'caught') { box(11, 20, 9, 8, eye); box(17, 22, 2, 4, K); box(29, 21, 8, 7, eye); box(30, 23, 2, 4, K); box(16, 5, 15, 14, eye); box(20, 8, 7, 8, K); box(21, 9, 2, 2, W) }
  if (mood === 'hit') {
    const cross = (x: number, y: number, n: number) => { for (let i = 0; i < n; i++) { box(x + i, y + i, 2, 1, K); box(x + n - 1 - i, y + i, 2, 1, K) } }
    cross(13, 21, 6); cross(28, 21, 6); cross(20, 10, 7)
  }
  pair(22, 29, 1, 2, shade)
  if (mood === 'thinking') { box(13, 36, 20, 2, MOUTH); box(16, 36, 3, 4, W); box(27, 36, 3, 3, W) }
  else {
    const deep = mood === 'caught' ? 3 : 0
    box(11, 34, 24, 6 + deep, MOUTH)
    for (const [x, h] of [[12, 3], [16, 5], [21, 2], [26, 4], [31, 3]] as const) if (mood !== 'hit' || x !== 16) box(x, 34, 3, h, W)
    if (mood === 'hit') { box(14, 45, 3, 4, W); box(22, 38, 7, 4, LIME) }
  }
  for (const [x, y] of [[8, 29], [32, 17], [14, 41]] as const) box(x, y, 3, 3, LIME)
  const hair = mood === 'caught' ? -2 : 0
  if (mood !== 'caught') { box(17, 3, 2, 5, '#584030'); box(22, 2, 2, 5, '#584030') } else { box(12, 3 + hair, 2, 7, '#584030'); box(34, hair, 2, 5, '#584030') }
}

function welder(brush: Brush, mood: Mood) {
  const { box, pair } = brush
  const [base, shade, strap, hot] = ['#505464', '#282c38', '#784020', '#f87820']
  if (mood === 'caught') {
    // 용접면을 들어 올려 얼굴이 드러난다.
    head(brush, '#a06848', '#684028', '#c89070', 10, 28, 12, 32)
    box(8, 0, 32, 14, base); box(36, 0, 4, 14, shade); box(12, 2, 24, 7, DARK); box(14, 4, 20, 3, hot); box(17, 4, 14, 1, '#f8e070'); box(6, 13, 36, 3, strap)
    pair(13, 18, 9, 9, W); pair(17, 21, 2, 3, K); pair(13, 16, 8, 2, '#301810'); box(23, 27, 3, 4, '#684028')
    box(16, 34, 16, 7, K); box(18, 34, 12, 2, W); box(20, 39, 8, 2, RED); box(12, 29, 4, 2, '#483028'); box(31, 31, 4, 2, '#483028')
  } else {
    head(brush, base, shade, '#808498', 8, 32, 5, 38); box(12, 16, 24, 10, DARK)
    if (mood === 'idle') { box(14, 18, 20, 6, hot); box(17, 19, 14, 3, '#f8e070') }
    if (mood === 'thinking') { box(14, 20, 20, 2, '#a04810'); box(16, 20, 5, 2, '#f8e070') }
    if (mood === 'hit') { box(14, 18, 20, 6, '#602808'); brush.crosses(15, 18, '#f8e070', 5); box(22, 16, 1, 5, W); box(23, 20, 2, 1, W); box(24, 21, 1, 5, W) }
    box(6, 3, 36, 3, strap)
    for (let y = 30; y < 41; y += 4) box(16, y, 16, 1, shade)
    box(29, 8, 7, 5, RED); box(30, 9, 5, 1, GOLD); box(12, 28, 1, 12, shade)
    if (mood === 'hit') { box(18, 28, 9, 8, shade); box(20, 30, 5, 4, K); box(34, 32, 1, 6, K); box(32, 37, 2, 1, K) }
  }
  pair(4, 16, 5, 9, strap)
  const sparks = [[42, 6], [45, 12], [40, 30], [44, 38], [2, 34], [4, 42]] as const
  if (mood === 'thinking') { box(42, 34, 2, 2, GOLD); box(3, 38, 2, 2, GOLD) }
  else for (const [x, y] of sparks) box(x, y, mood === 'idle' ? 2 : 3, mood === 'idle' ? 2 : 3, mood === 'idle' ? GOLD : hot)
  if (mood === 'caught') for (const [x, y] of [[1, 6], [44, 22], [1, 24], [42, 44]] as const) box(x, y, 2, 2, GOLD)
  pair(6, 43, 12, 5, strap)
}

function raider({ box, pair, crosses }: Brush, mood: Mood) {
  box(7, 4, 34, 42, '#483848'); box(4, 16, 40, 32, '#483848'); box(39, 16, 5, 32, '#281c28')
  const glass = ['#a8d8e8', '#6098b0', '#d8f0f8', '#407088']
  // 조각마다 비치는 빛. 표정이 바뀌면 비치는 자리도 바뀐다.
  const turn = { idle: 0, thinking: 1, caught: 2, hit: 0 }[mood]
  const fallen = (i: number, j: number) => mood === 'hit' && ['4,0', '5,0', '5,1', '0,6', '0,7', '1,7', '5,5'].includes(`${i},${j}`)
  for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) box(12 + i * 4, 9 + j * 4, 4, 4, fallen(i, j) ? DARK : glass[(i * 3 + j * 5 + i * j + turn) % 4]!)
  for (let i = 0; i < 12; i++) box(13 + i * 2, 12 + i * 2, 2, 1, K)
  for (let i = 0; i < 7; i++) box(30 - i * 2, 14 + i * 3, 1, 3, K)
  if (mood === 'idle') { pair(15, 19, 7, 4, K); pair(17, 20, 2, 2, RED); box(18, 33, 12, 2, K); pair(17, 31, 2, 2, K) }
  if (mood === 'thinking') { pair(15, 21, 7, 3, K); box(15, 22, 2, 1, RED); box(26, 22, 2, 1, RED); box(18, 34, 12, 2, K) }
  if (mood === 'caught') { pair(13, 17, 9, 8, K); pair(15, 19, 5, 4, RED); pair(17, 20, 1, 2, W); box(16, 31, 16, 7, K); pair(14, 29, 3, 4, K); for (const x of [18, 22, 26]) box(x, 31, 3, 2, W) }
  if (mood === 'hit') {
    crosses(14, 18, K, 6); box(18, 33, 5, 2, K); box(23, 35, 7, 2, K)
    for (const [x, y] of [[2, 42], [8, 46], [43, 10], [45, 5], [36, 46]] as const) box(x, y, 3, 2, '#a8d8e8')
  }
}

function queen(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade, rust] = ['#885038', '#503020', '#b85820']
  const flare = mood === 'caught' ? 2 : 0
  pair(5 - flare, 14, 8 + flare, 32, '#e8e0e0'); pair(7 - flare, 18, 2, 26, '#a8a0a0'); head(brush, base, shade, '#b87858', 11, 26, 14, 29)
  const slip = mood === 'hit' ? 3 : 0 // 왕관이 미끄러진다
  box(9 + slip, 8 + slip, 30, 7, rust); box(9 + slip, 13 + slip, 30, 2, '#703010')
  for (const [x, y] of [[9, 3], [16, 5], [22, 0], [29, 5], [36, 3]] as const) {
    if (mood === 'hit' && x === 16) continue // 톱니가 하나 빠졌다
    box(x + slip, y + slip, 4, 9, rust); box(x + 1 + slip, y + slip, 1, 5, '#e89050')
  }
  box(21 + slip, 8 + slip, 6, 6, GOLD); box(23 + slip, 10 + slip, 2, 2, K)
  if (mood === 'hit') crosses(14, 19, GOLD, 6); else eyes(brush, mood, shade, 20, GOLD)
  if (mood === 'idle') pair(14, 18, 8, 1, K)
  if (mood === 'thinking') { box(14, 19, 8, 1, K); box(26, 16, 8, 1, K) }
  if (mood === 'caught') pair(13, 16, 8, 1, K)
  // 전투 분장. 맞으면 번진다.
  box(13, mood === 'caught' ? 27 : 25, 22, 2, RED)
  if (mood === 'hit') { box(15, 27, 2, 5, RED); box(31, 27, 2, 3, RED); box(27, 27, 1, 4, RED) }
  nose(brush, shade, 27)
  if (mood === 'idle') { box(17, 36, 14, 3, '#a02030'); box(17, 37, 14, 1, K) }
  if (mood === 'thinking') { box(17, 37, 11, 2, '#a02030'); box(28, 35, 4, 2, '#a02030') }
  if (mood === 'caught') { box(16, 34, 16, 8, '#a02030'); box(18, 35, 12, 6, K); box(19, 35, 10, 2, W) }
  if (mood === 'hit') { box(17, 35, 14, 6, '#a02030'); box(18, 36, 12, 4, K); box(20, 36, 3, 1, W) }
  pair(9, 32, 3, 5, GOLD); if (mood === 'hit') { box(36, 32, 3, 5, '#e8e0e0'); box(40, 45, 3, 4, GOLD) }
}

export const opponents: Record<OpponentId, Record<Mood, Pix>> = {
  coward: portrait(ratfolk),
  bluffer: portrait(quack),
  charger: portrait(biker),
  honest: portrait(soldier),
  rock: portrait(gatekeeper),
  ambusher: portrait(nomad),
  fickle: portrait(mutant),
  avenger: portrait(welder),
  mimic: portrait(raider),
  ruler: portrait(queen),
}
