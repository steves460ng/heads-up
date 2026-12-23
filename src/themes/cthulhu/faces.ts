import type { OpponentId } from '../../core/config.ts'
import type { Mood, Pix } from '../types.ts'
import { DARK, eyes, GOLD, head, K, MOUTH, nose, portrait, RED, W, type Brush } from '../common/paint.ts'

/** 튀어나온 눈과 아가미. 놀라면 지느러미가 서고 거품을 뿜는다. */
function fishfolk({ box, pair, crosses }: Brush, mood: Mood) {
  const [base, shade, light, belly, fin] = ['#5098a0', '#286068', '#90d0d0', '#c8e0c8', '#e07850']
  const up = { idle: 0, thinking: 2, caught: -3, hit: 5 }[mood]
  for (const [x, h] of [[18, 6], [22, 9], [26, 6]] as const) box(x, 11 - h + up, 4, h + 4, fin)
  pair(1, 20 + up, 9, 4, fin); pair(3, 25 + up, 7, 4, fin); pair(1, 30 + up, 8, 3, fin)
  box(11, 9, 26, 34, base); box(7, 14, 34, 22, base); box(37, 14, 4, 22, shade); box(15, 32, 18, 12, belly); box(12, 10, 10, 2, light)
  pair(9, 31, 1, 6, shade); pair(12, 32, 1, 6, shade)
  if (mood === 'idle') { pair(6, 13, 13, 13, W); pair(6, 13, 13, 1, shade); pair(12, 17, 5, 6, K); pair(12, 17, 2, 2, W) }
  if (mood === 'thinking') { pair(6, 13, 13, 13, W); pair(6, 13, 13, 6, base); pair(6, 18, 13, 1, shade); box(6, 20, 4, 5, K); box(29, 20, 4, 5, K); box(41, 9, 2, 4, '#80c8f0') }
  if (mood === 'caught') { pair(4, 10, 16, 17, W); pair(11, 17, 3, 3, K); for (const [x, y] of [[35, 38], [40, 33], [43, 40], [38, 45]] as const) box(x, y, 3, 3, '#a0e0f0') }
  if (mood === 'hit') { pair(6, 13, 13, 13, W); crosses(8, 15, K, 8) }
  pair(22, 28, 1, 2, shade)
  if (mood === 'idle') { box(18, 36, 12, 2, K); pair(16, 37, 2, 2, K) }
  if (mood === 'thinking') box(21, 36, 6, 2, K)
  if (mood === 'caught') { box(18, 33, 12, 10, K); box(20, 35, 8, 6, MOUTH) }
  if (mood === 'hit') { box(17, 35, 14, 5, K); box(26, 38, 5, 6, '#e098a0') }
  pair(14, 44, 7, 4, base)
}

/** 터번과 큰 귀고리. 맞으면 터번이 풀린다. */
function medium(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade, cloth, fold] = ['#d8a078', '#986040', '#8038a0', '#582078']
  pair(5, 16, 7, 28, '#281828'); head(brush, base, shade, '#f0c8a0', 11, 26, 12, 30)
  const slip = mood === 'hit' ? 3 : mood === 'caught' ? -2 : 0
  box(10, 4 + slip, 28, 12, cloth); box(14, 1 + slip, 20, 4, cloth); box(8, 9 + slip, 32, 6, cloth)
  for (let i = 0; i < 4; i++) box(12 + i * 6, 5 + i + slip, 8, 1, fold)
  box(8, 14 + slip, 32, 2, fold); box(21, 6 + slip, 6, 7, GOLD); box(22, 7 + slip, 4, 5, mood === 'caught' ? '#f0f8ff' : '#48e0a8'); box(23, 8 + slip, 1, 1, W)
  if (mood === 'hit') { box(38, 16, 4, 20, cloth); box(40, 34, 5, 4, cloth); crosses(14, 21, K, 6) }
  else {
    pair(13, 20, 9, 7, '#6040a0')
    if (mood === 'idle') { pair(14, 22, 7, 4, W); pair(17, 22, 3, 4, '#208868'); pair(18, 23, 1, 2, K) }
    if (mood === 'thinking') { pair(14, 24, 7, 1, K); pair(15, 25, 1, 1, K); pair(19, 25, 1, 1, K) } // 눈을 감고 영혼의 말을 듣는 척한다
    if (mood === 'caught') { pair(13, 19, 9, 8, W); box(16, 21, 3, 4, K); box(29, 21, 3, 4, K) }
  }
  pair(13, mood === 'caught' ? 16 : 18, 8, 1, K)
  nose(brush, shade, 27)
  if (mood === 'idle') { box(17, 36, 13, 2, '#c02050'); box(29, 34, 3, 2, '#c02050'); box(19, 38, 9, 1, '#801030') }
  if (mood === 'thinking') { box(20, 35, 8, 5, '#c02050'); box(22, 36, 4, 3, K) }
  if (mood === 'caught') { box(17, 34, 14, 7, '#c02050'); box(19, 35, 10, 5, K); box(19, 35, 10, 2, W) }
  if (mood === 'hit') { box(18, 36, 12, 5, '#c02050'); box(20, 37, 8, 3, K); box(30, 38, 3, 1, '#c02050') }
  box(33, 32, 1, 1, K)
  const swing = { idle: 0, thinking: 0, caught: -2, hit: 2 }[mood]
  pair(7 + swing, 30, 5, 2, GOLD); pair(6 + swing, 32, 2, 6, GOLD); pair(11 + swing, 32, 2, 6, GOLD); pair(7 + swing, 38, 5, 2, GOLD)
  box(16, 44, 16, 4, cloth); for (let x = 14; x < 35; x += 4) box(x, 43, 2, 2, GOLD)
}

/** 노란 방수모와 흰 수염, 한쪽 안대 */
function whaler(brush: Brush, mood: Mood) {
  const { box, pair } = brush
  const [base, shade, coat, dim, beard] = ['#c07850', '#804830', '#e8b820', '#a07808', '#d8d8d0']
  head(brush, base, shade, '#e0a078', 11, 26, 12, 24)
  const lift = { idle: 0, thinking: 2, caught: -4, hit: 2 }[mood]
  box(12, 3 + lift, 24, 10, coat); box(15, 1 + lift, 18, 3, coat); box(5, 13 + lift, 38, 3, coat); box(3, 15 + lift, 42, 2, dim); box(31, 3 + lift, 5, 10, dim); box(14, 4 + lift, 3, 6, '#f8e070')
  // 안대
  box(26, 19, 10, 8, K); box(12, 18, 24, 1, K)
  if (mood === 'idle') { box(13, 20, 8, 6, W); box(16, 21, 4, 4, K); box(12, 18, 10, 2, beard) }
  if (mood === 'thinking') { box(13, 23, 8, 2, W); box(13, 23, 3, 2, K); box(12, 20, 10, 3, beard) }
  if (mood === 'caught') { box(12, 18, 10, 9, W); box(16, 21, 3, 3, RED); box(11, 15, 11, 2, beard); box(28, 21, 2, 2, RED) }
  if (mood === 'hit') for (let i = 0; i < 6; i++) { box(14 + i, 20 + i, 2, 1, K); box(19 - i, 20 + i, 2, 1, K) }
  nose(brush, shade, 25); box(20, 27, 8, 4, '#d85840')
  box(8, 31, 32, 12, beard); box(12, 43, 24, 4, beard); box(17, 47, 14, 2, beard); pair(7, 26, 4, 8, beard); box(34, 31, 6, 12, '#a8a8a0'); pair(14, 40, 2, 5, '#a8a8a0'); box(23, 42, 2, 6, '#a8a8a0')
  if (mood === 'idle') { box(16, 34, 15, 5, K); box(17, 34, 4, 2, W); box(23, 34, 3, 2, GOLD); box(28, 34, 3, 2, W) }
  if (mood === 'thinking') box(18, 35, 12, 2, K)
  if (mood === 'caught') { box(14, 32, 20, 9, K); for (let x = 15; x < 32; x += 4) box(x, 32, 3, 3, x === 23 ? GOLD : W); box(18, 38, 12, 3, RED) }
  if (mood === 'hit') { box(17, 34, 13, 6, K); box(18, 34, 3, 2, W); box(36, 44, 3, 3, GOLD) }
  // 물고 있는 파이프
  if (mood === 'idle' || mood === 'thinking') { box(30, 36, 9, 2, '#583018'); box(37, 32, 6, 6, '#583018'); box(38, 32, 4, 1, '#f07020'); box(40, 27, 2, 3, '#808080'); box(42, 23, 2, 3, '#606060') }
}

/** 중절모와 세운 옷깃. 표정이 흐트러지지 않는다. */
function detective(brush: Brush, mood: Mood) {
  const { box, pair } = brush
  const [base, shade, hat, band, coat] = ['#e0b898', '#a07858', '#706048', '#302820', '#907850']
  head(brush, base, shade, '#f8d8c0', 11, 26, 12, 31)
  const y = { idle: 0, thinking: 2, caught: -3, hit: 1 }[mood]
  const x = mood === 'hit' ? 4 : 0
  box(12 + x, 3 + y, 24, 11, hat); box(14 + x, 1 + y, 8, 3, hat); box(26 + x, 1 + y, 8, 3, hat); box(12 + x, 10 + y, 24, 3, band); box(5 + x, 13 + y, 38, 3, hat); box(5 + x, 15 + y, 38, 1, '#483c2c'); box(14 + x, 4 + y, 2, 5, '#988868')
  eyes(brush, mood, shade, 22)
  if (mood !== 'hit') { if (mood === 'thinking') { box(14, 20, 8, 2, '#483020'); box(26, 19, 8, 2, '#483020') } else pair(14, mood === 'caught' ? 17 : 19, 8, 2, '#483020') }
  pair(13, 28, 7, 1, shade) // 밤새운 눈밑
  nose(brush, shade, 27)
  box(17, 34, 14, 2, '#483020')
  if (mood === 'idle') box(18, 38, 12, 1, K)
  if (mood === 'thinking') { box(19, 38, 9, 1, K); box(27, 37, 2, 1, K) }
  if (mood === 'caught') { box(20, 37, 8, 5, K); box(21, 37, 6, 1, W) }
  if (mood === 'hit') { box(18, 38, 12, 3, K); box(20, 38, 8, 1, W) }
  pair(4, 36, 9, 13, coat); pair(8, 33, 5, 8, coat); pair(12, 41, 5, 8, coat); pair(12, 41, 1, 8, '#584828'); box(19, 45, 10, 4, W); box(22, 45, 4, 4, RED)
  if (mood === 'caught') { box(37, 26, 9, 12, '#e8e0c0'); box(37, 26, 9, 2, band); for (let i = 0; i < 3; i++) box(39, 30 + i * 2, 5, 1, K) } // 수첩을 꺼내 적는다
}

/** 녹슨 잠수 헬멧. 유리 너머의 불빛만 보인다. */
function diver({ box, pair }: Brush, mood: Mood) {
  const [brass, shade, light, moss] = ['#b88838', '#705018', '#e8c878', '#408060']
  box(8, 5, 32, 36, brass); box(5, 10, 38, 26, brass); box(13, 2, 22, 4, brass); box(38, 10, 5, 26, shade); box(9, 6, 10, 2, light); box(7, 11, 2, 10, light)
  box(20, 0, 8, 4, shade); box(3, 40, 42, 9, brass); box(3, 40, 42, 2, shade); for (const x of [6, 15, 24, 33, 41]) box(x, 44, 3, 3, light)
  // 옆 창
  pair(3, 18, 5, 11, shade); pair(4, 20, 3, 7, DARK)
  // 앞 창
  box(12, 11, 24, 23, shade); box(10, 14, 28, 17, shade); box(14, 13, 20, 19, DARK); box(12, 16, 24, 13, DARK)
  for (const [x, y] of [[13, 12], [33, 12], [13, 31], [33, 31]] as const) box(x, y, 2, 2, light)
  const glow = '#80f0d0'
  const water = { idle: 27, thinking: 24, caught: 29, hit: 21 }[mood]
  box(14, water, 20, 32 - water, '#185058'); box(14, water, 20, 1, '#38a0a0')
  if (mood === 'idle') pair(17, 20, 4, 4, glow)
  if (mood === 'thinking') { pair(17, 21, 4, 1, glow); box(29, 15, 2, 2, '#38a0a0'); box(26, 18, 1, 1, '#38a0a0') }
  if (mood === 'caught') { pair(15, 17, 7, 7, glow); pair(18, 20, 2, 2, K) }
  if (mood === 'hit') {
    for (let i = 0; i < 5; i++) { pair(16 + i, 16 + i, 1, 1, glow); pair(20 - i, 16 + i, 1, 1, glow) }
    box(27, 13, 1, 6, W); box(28, 18, 3, 1, W); box(24, 18, 3, 1, W); box(30, 19, 1, 7, W); box(22, 19, 2, 1, W)
    for (const [x, y] of [[34, 28], [36, 34], [33, 38]] as const) box(x, y, 2, 4, '#38a0a0')
  }
  // 따개비와 이끼
  box(34, 6, 5, 4, moss); box(36, 9, 5, 3, moss); box(6, 34, 6, 4, moss); box(30, 38, 7, 3, moss); box(9, 33, 3, 3, '#d8d0c0'); box(10, 34, 1, 1, K); box(36, 4, 3, 3, '#d8d0c0'); box(37, 5, 1, 1, K)
  if (mood === 'caught') { box(21, 0, 6, 2, RED); pair(1, 14, 2, 3, W) }
}

/** 이마의 등불만 밝은 심해어. 등불이 표정을 대신한다. */
function angler({ box, pair, crosses }: Brush, mood: Mood) {
  const [base, shade, light, tooth] = ['#483858', '#281c38', '#786090', '#e8e8c8']
  box(8, 14, 32, 30, base); box(4, 19, 40, 20, base); box(39, 19, 5, 20, shade); box(12, 43, 24, 5, shade); box(10, 15, 9, 2, light); pair(1, 24, 4, 10, shade)
  const lamp = { idle: '#f8e070', thinking: '#a89040', caught: '#ffffff', hit: '#404040' }[mood]
  const drop = mood === 'hit' ? 9 : 0
  box(23, 6, 2, 9, light); box(24, 5, 9, 2, light); box(32, 5, 2, 3 + drop, light); box(30, 7 + drop, 6, 6, lamp); box(31, 6 + drop, 4, 8, lamp)
  if (mood !== 'hit') { box(32, 8, 2, 2, W); if (mood !== 'thinking') for (const [x, y] of [[27, 9], [38, 9], [32, 2], [38, 4]] as const) box(x, y, 2, 2, lamp) }
  if (mood === 'idle') { pair(11, 21, 7, 5, '#c8f0e0'); pair(15, 22, 2, 3, K) }
  if (mood === 'thinking') { pair(11, 23, 7, 2, '#c8f0e0'); box(11, 23, 2, 2, K); box(30, 23, 2, 2, K) }
  if (mood === 'caught') { pair(10, 19, 9, 9, '#c8f0e0'); pair(14, 22, 2, 3, K) }
  if (mood === 'hit') crosses(11, 20, '#c8f0e0', 6)
  const open = { idle: 7, thinking: 3, caught: 11, hit: 8 }[mood]
  box(7, 31, 34, open, '#180810')
  for (const [i, x] of [8, 13, 18, 23, 28, 33, 38].entries()) {
    if (mood === 'hit' && i % 3 === 1) continue
    box(x, 31, 2, Math.min(open, i % 2 ? 6 : 4), tooth); box(x + 2, 31 + open - (i % 2 ? 2 : 4), 2, i % 2 ? 2 : 4, tooth)
  }
  if (mood === 'hit') { box(13, 44, 2, 4, tooth); box(34, 45, 4, 2, tooth) }
}

/** 눈과 입이 제멋대로 돋는 덩어리. 표정이 바뀔 때마다 자리가 바뀐다. */
function blob({ box }: Brush, mood: Mood) {
  const [base, shade, light, eye] = ['#386850', '#1c3c30', '#68a880', '#f0e060']
  const grow = { idle: 0, thinking: 1, caught: -4, hit: 5 }[mood]
  box(10, 10 + grow, 28, 38, base); box(5, 18 + grow, 38, 30, base); box(2, 30, 44, 18, base); box(16, 5 + grow, 12, 8, base); box(30, 7 + grow, 7, 6, base); box(40, 20 + grow, 3, 28, shade); box(12, 12 + grow, 8, 2, light); box(4, 32, 2, 8, light); box(8, 45, 32, 3, shade)
  const look = (x: number, y: number, n: number, px: number, py: number) => { box(x, y, n, n, eye); box(x + px, y + py, 2, 3, K) }
  const shut = (x: number, y: number, n: number) => box(x, y, n, 1, K)
  const cross = (x: number, y: number, n: number) => { for (let i = 0; i < n; i++) { box(x + i, y + i, 1, 1, eye); box(x + n - 1 - i, y + i, 1, 1, eye) } }
  const mouth = (x: number, y: number, w: number, h: number) => { box(x, y, w, h, '#501828'); for (let i = 0; i < w - 1; i += 3) box(x + i, y, 2, Math.min(2, h), W) }
  if (mood === 'idle') { look(18, 8, 7, 3, 2); look(9, 20, 8, 4, 3); look(29, 17, 9, 2, 3); look(23, 27, 5, 1, 1); mouth(8, 34, 14, 5); mouth(27, 36, 13, 6); mouth(20, 20, 7, 3) }
  if (mood === 'thinking') { look(18, 9, 7, 0, 3); shut(9, 24, 8); look(29, 18, 9, 7, 4); shut(23, 29, 5); mouth(9, 35, 10, 2); mouth(28, 38, 11, 2); mouth(21, 21, 5, 2) }
  if (mood === 'caught') { look(17, 3, 9, 3, 3); look(6, 15, 11, 4, 4); look(28, 12, 12, 5, 4); look(21, 25, 7, 2, 2); look(5, 40, 5, 1, 1); look(38, 28, 5, 1, 1); mouth(9, 30, 10, 9); mouth(27, 32, 12, 10) }
  if (mood === 'hit') { cross(18, 13, 6); cross(9, 23, 7); cross(30, 22, 7); cross(23, 30, 4); mouth(9, 36, 12, 7); mouth(27, 38, 12, 5); box(29, 43, 5, 4, '#c05070'); for (const [x, y] of [[1, 24], [44, 22], [38, 8], [6, 12]] as const) box(x, y, 3, 3, base) }
}

/** 베일 너머로 젖은 눈만 빛난다. 놀라면 베일을 걷는다. */
function widow(brush: Brush, mood: Mood) {
  const { box, pair, crosses } = brush
  const [base, shade, cloth, lace] = ['#c0c8d0', '#788898', '#202030', '#404060']
  pair(3, 14, 12, 35, cloth); box(9, 5, 30, 14, cloth); head(brush, base, shade, '#e0e8f0', 12, 24, 11, 31)
  box(10, 6, 28, 8, cloth); box(14, 2, 20, 6, cloth); box(7, 12, 34, 3, '#383850')
  box(28, 4, 8, 7, '#a01838'); box(30, 5, 4, 4, '#d83050'); box(31, 6, 2, 2, '#601020') // 모자의 꽃
  if (mood === 'idle') { pair(15, 22, 6, 4, W); pair(18, 22, 2, 4, '#3888c0'); pair(14, 20, 7, 1, K) }
  if (mood === 'thinking') { pair(15, 24, 6, 1, K); pair(14, 21, 7, 1, lace) }
  if (mood === 'caught') { pair(13, 19, 9, 8, W); pair(16, 21, 3, 4, '#40e0f0'); pair(17, 22, 1, 2, K); box(14, 17, 7, 1, K); box(27, 17, 7, 1, K) }
  if (mood === 'hit') crosses(14, 20, K, 6)
  pair(16, 27, 1, mood === 'idle' ? 6 : mood === 'hit' ? 9 : 4, '#58b8e8') // 마르지 않는 눈물
  nose(brush, shade, 26)
  if (mood === 'idle') box(20, 36, 8, 2, '#701838')
  if (mood === 'thinking') box(21, 36, 6, 2, '#701838')
  if (mood === 'caught') { box(19, 34, 10, 6, '#701838'); box(20, 35, 8, 4, K); box(20, 35, 8, 1, W) }
  if (mood === 'hit') { box(19, 36, 10, 4, '#701838'); box(21, 37, 6, 2, K) }
  // 그물 베일
  const veil = (from: number, to: number) => { for (let y = from; y < to; y += 3) for (let x = 11 + (y % 2) * 3; x < 37; x += 6) box(x, y, 1, 1, cloth) }
  if (mood === 'caught') { pair(7, 14, 5, 26, lace); box(9, 14, 30, 2, lace) } else if (mood === 'hit') { veil(15, 28); box(33, 28, 6, 14, lace) } else { veil(15, 34); box(11, 34, 26, 1, lace) }
  box(14, 43, 20, 6, cloth); box(22, 42, 4, 5, '#48a0a0'); box(23, 43, 2, 2, W)
}

/** 두건 속의 매끈한 가면. 표정은 앞사람 것을 흉내 낸 낙서다. */
function cultist({ box, pair, crosses }: Brush, mood: Mood) {
  const [robe, dim, light, mask, edge] = ['#284838', '#142820', '#407058', '#e8e0d0', '#a89c88']
  box(10, 3, 28, 46, robe); box(6, 9, 36, 40, robe); box(2, 34, 44, 15, robe); box(17, 0, 14, 5, robe); box(38, 10, 4, 39, dim); box(9, 8, 2, 26, light); box(12, 9, 24, 34, dim)
  const slip = mood === 'hit' ? 3 : 0
  box(15 + slip, 11 + slip, 18, 30, mask); box(13 + slip, 15 + slip, 22, 21, mask); box(32 + slip, 15 + slip, 3, 21, edge); box(17 + slip, 39 + slip, 14, 2, edge)
  if (mood === 'idle') { pair(17, 22, 5, 2, K); box(19, 33, 10, 1, K) }
  if (mood === 'thinking') { box(17, 22, 5, 1, K); box(26, 22, 5, 1, K); box(22, 33, 4, 1, K); box(23, 14, 2, 5, edge) } // 그리다 만 표정
  if (mood === 'caught') { pair(15, 19, 7, 7, K); pair(17, 21, 3, 3, '#48e0a8'); box(17, 31, 14, 6, K); box(18, 32, 12, 3, W); for (let x = 20; x < 30; x += 3) box(x, 32, 1, 3, K) }
  if (mood === 'hit') { crosses(16, 21, K, 5); box(21, 34, 9, 2, K); box(26, 14, 1, 8, K); box(27, 21, 3, 1, K); box(29, 22, 1, 8, K); box(27, 29, 2, 1, K); for (const [x, y] of [[8, 42], [14, 45], [35, 44]] as const) box(x, y, 3, 2, mask) }
  box(23 + slip, 26 + slip, 2, 3, edge)
  // 목걸이의 눈
  box(19, 44, 10, 4, GOLD); box(21, 45, 6, 2, mood === 'caught' ? RED : W); box(23, 45, 2, 2, K)
}

/** 문어 머리와 날개. 고민하면 촉수가 말리고 놀라면 뻗친다. */
function cthulhu({ box, pair, crosses }: Brush, mood: Mood) {
  const [base, shade, light, wing, iris] = ['#38905c', '#1c5038', '#78d098', '#285048', '#f8c020']
  const flap = { idle: 0, thinking: 2, caught: -4, hit: 5 }[mood]
  pair(0, 12 + flap, 4, 26, wing); pair(3, 7 + flap, 3, 32, '#386858'); pair(5, 14 + flap, 5, 24, wing); pair(1, 9 + flap, 2, 4, '#c8c0a0')
  box(12, 2, 24, 28, base); box(8, 7, 32, 20, base); box(16, 0, 16, 3, base); box(36, 7, 4, 20, shade); box(13, 3, 9, 2, light); box(10, 8, 2, 8, light)
  for (const [x, y] of [[20, 5], [27, 3], [31, 8], [15, 9]] as const) box(x, y, 3, 2, shade)
  pair(14, 11, 1, 3, shade); box(23, 7, 2, 7, shade)
  if (mood === 'idle') { pair(11, 17, 10, 6, K); pair(12, 18, 8, 4, iris); pair(16, 18, 2, 4, K); pair(10, 15, 11, 2, shade) }
  if (mood === 'thinking') { pair(11, 20, 10, 3, K); pair(12, 21, 8, 1, iris); pair(10, 16, 11, 4, shade) }
  if (mood === 'caught') { pair(9, 14, 12, 11, K); pair(10, 15, 10, 9, '#ff5030'); pair(14, 16, 2, 7, K); pair(8, 12, 12, 2, shade) }
  if (mood === 'hit') crosses(12, 16, iris, 7)
  // 턱에서 늘어진 촉수
  box(11, 26, 26, 6, base)
  const long = { idle: 0, thinking: -4, caught: 2, hit: -1 }[mood]
  for (const [i, [x, h]] of ([[9, 15], [14, 19], [19, 16], [25, 18], [30, 20], [35, 14]] as const).entries()) {
    const tall = h + long
    const color = i % 2 ? '#48a870' : base
    box(x, 28, 4, tall, color); box(x + 3, 28, 1, tall, shade)
    const side = i < 3 ? -1 : 1
    if (mood === 'thinking') { box(x, 26 + tall, 6, 3, color); box(x + 4, 23 + tall, 2, 4, color) } // 끝이 말린다
    else if (mood === 'caught') { box(x + side * 3, 24 + tall, 4, 4, color); box(x + side * 5, 21 + tall, 3, 4, color) } // 사방으로 뻗친다
    else box(x + side * 2, 26 + tall, 4, 3, color)
    for (let y = 31; y < 26 + tall; y += 4) box(x + 1, y, 1, 1, light)
  }
  if (mood === 'hit') { box(5, 44, 4, 3, base); box(40, 42, 5, 3, base); box(30, 3, 1, 7, K); box(31, 9, 3, 1, K) }
}

export const opponents: Record<OpponentId, Record<Mood, Pix>> = {
  coward: portrait(fishfolk),
  bluffer: portrait(medium),
  charger: portrait(whaler),
  honest: portrait(detective),
  rock: portrait(diver),
  ambusher: portrait(angler),
  fickle: portrait(blob),
  avenger: portrait(widow),
  mimic: portrait(cultist),
  ruler: portrait(cthulhu),
}
