/**
 * 효과음. 파일 없이 브라우저에서 직접 만들어 낸다. 결과는 이미 화면에 나온 것만 소리로 옮긴다.
 * 브라우저는 처음 누르기 전까지 소리를 막으므로, 막혀 있거나 소리를 못 내는 기기에서도 게임은 그대로 진행된다.
 */
export type Cue =
  | { cue: 'deal'; count: number }
  | { cue: 'burn'; amount: number }
  | { cue: 'toss' | 'skill' | 'flip' | 'strike' | 'block' | 'caught' | 'buy' | 'revive' | 'victory' | 'defeat' }
  | { cue: 'hit'; damage: number; isGood: boolean; isDown: boolean }
type HitCue = Extract<Cue, { cue: 'hit' }>

interface Note {
  /** 시작 시각과 길이(초) */
  at: number
  duration: number
  /** 시작할 때의 높이(Hz) */
  from: number
  /** 끝날 때의 높이. 없으면 그대로 */
  to?: number
  wave?: OscillatorType | 'noise'
  volume?: number
}

/** 이만큼의 피해부터 가장 묵직하게 울린다 */
const HEAVIEST_DAMAGE = 25
/** 불꽃이 하나 늘 때마다 높아지는 비율 */
const BURN_PITCH_STEP = 1.26
/** 가락의 마지막 음은 길게 끈다 */
const LAST_NOTE_STRETCH = 2.5

/** 음을 같은 간격으로 이어 가락을 만든다 */
const makeMelody = (
  pitches: readonly number[],
  gap: number,
  duration: number,
  wave: OscillatorType = 'square',
): Note[] =>
  pitches.map((from, index) => {
    const isLast = index === pitches.length - 1
    return { at: index * gap, duration: isLast ? duration * LAST_NOTE_STRETCH : duration, from, wave }
  })

/** 가락 전체를 뒤로 미룬다 */
const delayNotes = (notes: readonly Note[], delay: number): Note[] =>
  notes.map((note) => ({ ...note, at: note.at + delay }))

/** 카드를 한 장씩 빠르게 까는 소리 */
const makeDealNotes = (count: number): Note[] =>
  Array.from({ length: count }, (_, index) => ({
    at: index * 0.05,
    duration: 0.04,
    from: 2600,
    wave: 'noise',
    volume: 0.5,
  }))

/** 새 라운드의 카드를 돌리고, 동전이 돌다가 앉는다. */
function makeTossNotes(pace: number): Note[] {
  const spins = [0.25, 0.4, 0.55].map((at): Note => ({
    at: at * pace,
    duration: 0.03,
    from: 2100,
    wave: 'triangle',
    volume: 0.5,
  }))
  return [
    ...makeDealNotes(2),
    ...spins,
    { at: 1.05 * pace, duration: 0.06, from: 1319, wave: 'triangle' },
    { at: 1.05 * pace + 0.06, duration: 0.2, from: 1760, wave: 'triangle' },
  ]
}

/** 많이 태울수록 크고 길게 타오른다. 0이면 참는 소리 */
function makeBurnNotes(amount: number, pace: number): Note[] {
  if (amount === 0) return [{ at: 0, duration: 0.08, from: 200, to: 150, wave: 'triangle' }]
  const blaze: Note = {
    at: 0,
    duration: 0.2 + 0.1 * amount,
    from: 500 + 500 * amount,
    to: 200,
    wave: 'noise',
    volume: 0.5 + 0.15 * amount,
  }
  const flames = Array.from({ length: amount }, (_, index): Note => ({
    at: index * 0.09 * pace,
    duration: 0.08,
    from: 220 * BURN_PITCH_STEP ** index,
    to: 330 * BURN_PITCH_STEP ** index,
  }))
  return [blaze, ...flames]
}

/** 상대 카드 두 장이 차례로 뒤집히는 소리 */
const makeFlipNotes = (pace: number): Note[] =>
  [0, 0.35].flatMap((at): Note[] => [
    { at: at * pace, duration: 0.05, from: 3000, wave: 'noise' },
    { at: at * pace, duration: 0.07, from: at ? 440 : 330, wave: 'triangle' },
  ])

/** 큰 피해일수록 낮고 길게 울린다. */
function makeHitNotes({ damage, isGood, isDown }: HitCue): Note[] {
  const weight = Math.min(1, damage / HEAVIEST_DAMAGE)
  const ending = isDown
    ? delayNotes(makeMelody([392, 330, 262, 196], 0.1, 0.09), 0.25)
    : delayNotes(makeMelody(isGood ? [523, 784] : [247, 185], 0.09, 0.08), 0.15)
  return [
    { at: 0, duration: 0.12 + 0.3 * weight, from: 1800 - 1200 * weight, to: 120, wave: 'noise', volume: 1 + weight },
    { at: 0, duration: 0.15 + 0.35 * weight, from: 220 - 100 * weight, to: 45, wave: 'triangle', volume: 1.5 + weight },
    ...ending,
  ]
}

/** 소리를 이루는 음. pace는 게임 속도 */
export function makeNotes(cue: Cue, pace: number): Note[] {
  switch (cue.cue) {
    case 'deal':
      return makeDealNotes(cue.count)
    case 'toss':
      return makeTossNotes(pace)
    case 'burn':
      return makeBurnNotes(cue.amount, pace)
    case 'skill':
      return makeMelody([523, 659, 784, 1047], 0.05, 0.06)
    case 'flip':
      return makeFlipNotes(pace)
    case 'strike':
      return [{ at: 0, duration: 0.35 * pace, from: 400, to: 3000, wave: 'noise', volume: 0.7 }]
    case 'hit':
      return makeHitNotes(cue)
    case 'block':
      return [
        { at: 0, duration: 0.1, from: 330, wave: 'triangle' },
        { at: 0.1, duration: 0.12, from: 330, wave: 'triangle' },
      ]
    case 'caught':
      return makeMelody([880, 622, 880, 622], 0.09, 0.08)
    case 'buy':
      return makeMelody([988, 1319], 0.07, 0.07)
    case 'revive':
      return makeMelody([262, 330, 392, 523, 659], 0.08, 0.1, 'triangle')
    case 'victory':
      return makeMelody([523, 523, 523, 698, 659, 698, 880], 0.12, 0.11)
    case 'defeat':
      return makeMelody([330, 311, 294, 220], 0.18, 0.16, 'triangle')
  }
}

const MASTER_VOLUME = 0.07
/** 소리를 예약할 때 조금 늦춰 첫머리가 잘리지 않게 한다(초) */
const START_DELAY = 0.01
/** 0으로는 줄일 수 없어 들리지 않을 만큼만 줄인다 */
const SILENCE = 0.0005

let audio: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null

/** 누르는 순간에 불러야 소리가 열린다. */
export function wakeSound(): void {
  try {
    audio ??= new AudioContext()
    // iPhone은 전화 등으로 끊기면 suspended가 아니라 interrupted가 된다.
    if (audio.state !== 'running') void audio.resume().catch(() => {})
  } catch {
    audio = null
  }
}

/** 소리를 낸다. 막혀 있는 동안 쌓인 소리가 나중에 한꺼번에 나지 않게, 막혀 있으면 버린다. */
export function playSound(cue: Cue, pace: number): void {
  if (!audio || audio.state !== 'running') return
  for (const note of makeNotes(cue, pace)) playNote(audio, note)
}

/** 음 하나를 예약한다 */
function playNote(context: AudioContext, note: Note) {
  const start = context.currentTime + START_DELAY + note.at
  const end = start + note.duration
  const gain = context.createGain()
  gain.gain.setValueAtTime(MASTER_VOLUME * (note.volume ?? 1), start)
  gain.gain.exponentialRampToValueAtTime(SILENCE, end)
  gain.connect(context.destination)

  const source =
    note.wave === 'noise' ? connectNoise(context, note, start, gain) : connectTone(context, note, start, gain)
  source.start(start)
  source.stop(end)
}

/** 높이를 시작부터 끝까지 고르게 옮긴다 */
function slidePitch(pitch: AudioParam, { from, to = from, duration }: Note, start: number) {
  pitch.setValueAtTime(from, start)
  pitch.exponentialRampToValueAtTime(to, start + duration)
}

/** 바람이나 불길 같은 잡음. 높이는 걸러 내는 정도로 나타낸다 */
function connectNoise(context: AudioContext, note: Note, start: number, output: AudioNode): AudioScheduledSourceNode {
  const source = context.createBufferSource()
  source.buffer = noiseBuffer ??= makeNoiseBuffer(context)
  source.loop = true
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  slidePitch(filter.frequency, note, start)
  source.connect(filter).connect(output)
  return source
}

/** 높이가 또렷한 음 */
function connectTone(context: AudioContext, note: Note, start: number, output: AudioNode): AudioScheduledSourceNode {
  const source = context.createOscillator()
  source.type = (note.wave ?? 'square') as OscillatorType
  slidePitch(source.frequency, note, start)
  source.connect(output)
  return source
}

/** 잡음 0.5초. 한 번 만들어 되풀이해 쓴다 */
function makeNoiseBuffer(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate / 2, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
  return buffer
}
