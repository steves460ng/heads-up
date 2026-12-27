// 시안의 화면과 진행. 규칙 엔진이 아니라 정해진 한 라운드를 보여 준다. 수치는 docs/game-design.md를 따른다.
const $ = (id) => document.getElementById(id)
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const KO = {
  lang: 'English', hold: '참기', fold: '후퇴', dmg: (n) => `피해 ${n}`, winNow: (n) => `지금 이기면 피해 <strong>${n}</strong>`,
  go: '대결 시작', again: '이 라운드 다시', mana: (n) => `마나 ${n}`, smite: '강타', smiteS: '이기면 +4', shadow: '그림자손', eye: '꿰뚫는 눈',
  high: '하이 카드 Q', pair: '원 페어 10', straight: '스트레이트 Q',
  sum: (a) => `족보 ${a[0]} + 투지 ${a[1]} + 상대 투지 절반 ${a[2]} + 드래곤 ${a[3]} + 강타 ${a[4]} = <strong>${a[5]}</strong>`,
  folded: (b, h, n) => `기본 ${b} + 상대 투지 절반 ${h} = <strong>${n}</strong>`, power: '드래곤의 힘 +3', ko: '쓰러뜨렸다!', load: '상대를 부르는 중…', failed: '이 기기에서는 3D 화면을 열 수 없습니다.',
  hp: '체력', heat: '투지', energy: '마나',
}
const EN = {
  lang: '한국어', hold: 'Hold', fold: 'Retreat', dmg: (n) => `Take ${n}`, winNow: (n) => `Win now: <strong>${n}</strong> damage`,
  go: 'Start the fight', again: 'Replay this round', mana: (n) => `Mana ${n}`, smite: 'Smite', smiteS: 'Win: +4', shadow: 'Shadow', eye: 'True Sight',
  high: 'High card Q', pair: 'Pair of 10s', straight: 'Straight, Q',
  sum: (a) => `Hand ${a[0]} + spirit ${a[1]} + half foe spirit ${a[2]} + Dragon ${a[3]} + Smite ${a[4]} = <strong>${a[5]}</strong>`,
  folded: (b, h, n) => `Base ${b} + half foe spirit ${h} = <strong>${n}</strong>`, power: 'Dragon power +3', ko: 'Foe down!', load: 'Calling your foe…', failed: 'This device cannot show the 3D scene.',
  hp: 'HP', heat: 'Spirit', energy: 'Mana',
}
const FOES = {
  coward: { hp: [17, 22], start: 1, burn: [1, 0, 1], fire: '#ffb52e',
    ko: ['삐끗', '고블린 좀도둑', '훔치는 것보다 도망치는 솜씨가 좋다. 투기장에는 숨으러 들어왔다가 선수로 등록됐다.', '저기, 나가는 문이 어디야?', '어? 그거 내가 하려던 건데!', '졌으니까 이제 가도 되지?', '이겼다고? 내가? 일단 튀자!'],
    en: ['Oopsy', 'Goblin Pickpocket', 'Light fingers, lighter feet. Ducked into the arena to hide and got signed up as a fighter.', 'Um. Where is the exit?', 'Hey! I was about to do that!', 'I lost, so I can go now, right?', 'I won? Me? Quick, run!'],
    note: ['가만히 있어도 귀가 떨리고 눈이 문을 찾는다.', '투지를 태울 때 눈을 질끈 감았다가 손을 번쩍 든다.', '맞으면 귀가 접히고 몸이 식탁 아래로 숨는다.'] },
  charger: { hp: [26, 33], start: 2, burn: [2, 3, 2], fire: '#ff5a2a',
    ko: ['쿠르그', '오크 전사', '물러나는 법을 배운 적이 없다. 이빨이 빠질 때마다 적의 이름을 붙여 준다.', '쿠르그, 앞으로만 간다!', '꼼수! 쿠르그, 꼼수 싫다!', '이 이빨, 네 이름 붙인다.', '쿠르그 이겼다! 다음!'],
    en: ['Krug', 'Orc Warrior', 'Never learned the word “back”. Names every lost tooth after whoever knocked it out.', 'Krug go forward!', 'Trick! Krug hate trick!', 'This tooth get your name.', 'Krug win! Next!'],
    note: ['어깨가 들썩이도록 크게 숨을 쉰다.', '투지를 태울 때 주먹으로 식탁을 내리쳐 화면이 흔들린다.', '맞아도 물러서지 않고 이마부터 다시 들이민다.'] },
  ruler: { hp: [38, 54], start: 1, burn: [1, 2, 2], fire: '#46e89a',
    ko: ['에즈라드', '리치 왕', '처음 소원을 이룬 자다. 영원히 살게 해 달라고 빌었고, 이제는 끝내 줄 상대를 찾는다.', '네 버릇부터 보여 다오.', '그 손버릇, 천 번쯤 보았다.', '드디어… 고맙다.', '너도 아니었구나.'],
    en: ['Ezrad', 'Lich King', 'The first to win a wish. He asked to live forever. Now he looks for someone who can end it.', 'Show me your habits first.', 'I have seen that sleight a thousand times.', 'At last… thank you.', 'Not you either, then.'],
    note: ['의자에 앉지 않고 느리게 떠 있다.', '투지를 태울 때 손바닥을 펴 초록 불꽃을 띄운다.', '쓰러질 때 한 번 떠올랐다가 천천히 무너진다.'] },
}
const SUIT = { damage: ['드래곤', '피해 +3'], resource: ['타이거', '마나 +2'], heal: ['피닉스', '체력 4 회복'], disrupt: ['크라켄', '상대는 다음 라운드 첫 선택에 참기만 가능'] }
const BOARD = [['10', 'heal'], ['9', 'disrupt'], ['3', 'damage'], ['8', 'resource'], ['3', 'heal']]
const HAND = [['Q', 'damage'], ['J', 'damage'], ['10', 'resource']]
const FOEHAND = [['10', 'damage'], ['9', 'heal']]

const FL = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 3-6 4-10 2 2 3 3 3 5 2-3 3-7 2-12Z"/><path d="M12 14c2 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7Z"/></svg>'
const IC = {
  shadow: '<svg viewBox="0 0 32 32" style="--k:#e9b64a" aria-hidden="true"><path d="M7 30c-3-6-4-10-4-14 0-2 3-2 3 0l1 4V7c0-3 4-3 4 0v8-11c0-3 4-3 4 0v11-9c0-3 4-3 4 0v11l2-5c1-3 5-2 4 1-2 7-4 12-6 17Z"/><path d="m22 2 8 3-4 9-4-2Z" fill="#b3352c"/></svg>',
  eye: '<svg viewBox="0 0 32 32" style="--k:#8fd4ff" aria-hidden="true"><path d="M1 16Q16 0 31 16 16 32 1 16Z"/><circle cx="16" cy="16" r="7" fill="#16304a"/><circle cx="18" cy="14" r="2.5" fill="#fff"/></svg>',
  smite: '<svg viewBox="0 0 32 32" style="--k:#ff8a5a" aria-hidden="true"><path d="M3 2Q18 10 24 30 12 16 3 2ZM12 1q12 8 17 24Q21 11 12 1ZM1 10q10 8 14 20Q6 20 1 10Z"/></svg>',
}
const face = ([r, s], cls = '', id = '') => `<div class="card ${s} ${cls}" ${id && `id="${id}"`}><div class="bk"></div><div class="fc"><b>${r}</b></div></div>`

let lang = 'ko', L = KO, foe = 'charger', S, stage, turn = 0, sayT
const T = (id = foe) => FOES[id][lang]
const fresh = () => ({ street: 0, mine: 2, theirs: FOES[foe].start, mana: 4, hp: 41, foeHp: FOES[foe].hp[0], used: '', add: false, busy: false, over: '', calc: '' })
const half = (n) => Math.ceil(n / 2)
const now = () => (S.street >= 1 ? [L.straight, 10, [0, 1], [0, 1, 3]] : S.add ? [L.pair, 4, [2], [0]] : [L.high, 2, [], []])
const parts = () => { const a = [now()[1], S.mine, half(S.theirs), 3, 4]; return [...a, a.reduce((x, y) => x + y)] }

function pips(el, n, label) {
  if (!el.children.length) el.innerHTML = FL.repeat(9)
  ;[...el.children].forEach((c, i) => c.classList.toggle('on', i < n))
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${label} ${n} / 9`)
}
function hp(el, n, max) {
  el.children[0].style.transform = `scaleX(${Math.max(0, n) / max})`
  el.children[1].textContent = `${L.hp} ${Math.max(0, n)} / ${max}`
}
/** 카드는 처음 한 번만 만들고 그 뒤에는 클래스만 바꾼다. 그래야 자리와 움직임이 끊기지 않는다 */
function cards() {
  $('hand').innerHTML = HAND.map((c) => face(c)).join('')
  $('foeCards').innerHTML = FOEHAND.map((c) => face(c, 'down')).join('')
  $('board').innerHTML = BOARD.map((c, i) => (i < 3 ? face(c) : '<div class="slot"></div>')).join('')
}
function draw() {
  const t = T(), h = FOES[foe].hp[1]
  document.documentElement.lang = lang
  $('lang').textContent = L.lang; $('load').textContent = L.load
  $('fName').textContent = t[0]; $('fTitle').textContent = t[1]
  $('iName').textContent = t[0]; $('iTitle').textContent = t[1]; $('iText').textContent = t[2]; $('iGreet').textContent = t[3]; $('go').textContent = L.go
  hp($('fHp'), S.foeHp, h); hp($('mHp'), S.hp, 50)
  pips($('fHeat'), S.theirs, L.heat); pips($('mHeat'), S.mine, L.heat)
  $('mMana').innerHTML = [0, 1, 2, 3, 4].map((i) => `<i class="${i < S.mana ? 'on' : ''}"></i>`).join('')
  $('mMana').setAttribute('role', 'img'); $('mMana').setAttribute('aria-label', `${L.energy} ${S.mana} / 5`)
  const [name, , mh, mb] = now(), lost = S.over === 'fold'
  $('made').textContent = name
  $('calc').innerHTML = S.calc || L.winNow(parts()[5])
  ;[...$('hand').children].forEach((c, i) => { c.classList.toggle('made', !lost && mh.includes(i)); c.classList.toggle('off', i === 2 && !S.add) })
  ;[...$('board').children].forEach((c, i) => c.classList.toggle('made', !lost && mb.includes(i)))
  const sk = (k, n, cost) => { const u = S.used === k; return `<button type="button" id="sk-${k}" class="${S.used ? 'used' : ''}" ${S.used ? 'disabled' : ''}>${IC[k]}<span><b>${n}</b><span>${L.mana(cost)}</span></span></button>` }
  $('skills').innerHTML = sk('shadow', L.shadow, 3) + sk('eye', L.eye, 2) + `<button type="button" id="sk-smite" class="passive" disabled>${IC.smite}<span><b>${L.smite}</b><span>${L.smiteS}</span></span></button>`
  $('acts').innerHTML = S.over
    ? `<button type="button" class="again" id="again">${L.again}</button>`
    : `<button type="button" class="hold" data-n="0">${L.hold}</button>` + [1, 2, 3].map((n) => `<button type="button" class="b${n}" data-n="${n}" ${S.mine + n > 9 ? 'disabled' : ''}>${FL.repeat(n)}<small>+${n}</small></button>`).join('') + `<button type="button" class="fold" id="fold">${L.fold}<small>${L.dmg(4 + half(S.theirs))}</small></button>`
  $('game').classList.toggle('busy', S.busy)
  $('foes').innerHTML = Object.keys(FOES).map((k) => `<button type="button" data-foe="${k}" aria-pressed="${k === foe}">${FOES[k][lang][0]}</button>`).join('')
}
const again = (el) => { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on') }
function say(i, ms = 2200) { $('say').textContent = T()[i]; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), ms) }
const band = (t) => { $('band').textContent = t; again($('band')) }

function reset() {
  turn++; S = fresh(); cards(); draw()
  for (const k of ['say', 'dmg', 'strike', 'band']) $(k).classList.remove('on')
  $('auto').classList.remove('fire'); $('auto').textContent = ''
  stage?.play('idle'); stage?.heat(S.theirs); stage?.mine(S.mine)
}
async function choose(n) {
  if (S.busy || S.over) return
  const id = turn, live = () => id === turn
  S.busy = true; S.mine += n; stage.mine(S.mine); if (n === 3) stage.shake(0.1); draw()
  stage.play('think')
  await wait(1500); if (!live()) return
  const b = Math.min(9 - S.theirs, FOES[foe].burn[S.street])
  if (b) { stage.play('burn'); await wait(420); if (!live()) return; S.theirs += b; stage.heat(S.theirs); draw(); await wait(1100) }
  else { stage.play('idle'); await wait(500) }
  if (!live()) return
  if (S.street < 2) {
    S.street++
    const i = 2 + S.street
    $('board').children[i].outerHTML = face(BOARD[i], 'deal')
    await wait(560); if (!live()) return
    S.busy = false; draw(); return
  }
  // 쇼다운
  stage.play('show'); await wait(330); if (!live()) return
  const fc = [...$('foeCards').children]
  fc.forEach((c) => c.classList.add('in')); stage.shake(0.08)
  await wait(500); if (!live()) return
  for (const c of fc) { c.classList.remove('down', 'in'); c.style.opacity = 1; await wait(380); if (!live()) return }
  await wait(350); if (!live()) return
  const a = parts()
  $('auto').textContent = L.power; $('auto').classList.add('fire'); $('sk-smite').classList.add('fire')
  again($('strike')); await wait(700); if (!live()) return
  S.foeHp -= a[5]; S.calc = L.sum(a); S.over = 'win'
  const dead = S.foeHp <= 0
  stage.shake(0.3); stage.play(dead ? 'fall' : 'hit'); $('dmg').textContent = a[5]; again($('dmg')); draw()
  await wait(1200); if (!live()) return
  if (dead) band(L.ko)
  say(5, 3500); S.busy = false; draw()
}
async function fold() {
  if (S.busy || S.over) return
  const b = 4, h = half(S.theirs)
  S.hp -= b + h; S.over = 'fold'; S.calc = L.folded(b, h, b + h); S.theirs = S.mine = 0
  stage.heat(0); stage.mine(0); stage.shake(0.15); stage.play('win'); say(6, 3000); draw()
}
async function skill(k) {
  if (S.busy || S.over || S.used) return
  S.used = k; S.mana -= k === 'shadow' ? 3 : 2
  band(k === 'shadow' ? L.shadow : L.eye)
  if (k === 'shadow') { S.add = true; draw(); $('hand').children[2].classList.add('pop') }
  else { draw(); const c = $('foeCards').children[0]; c.classList.add('in'); const id = turn; await wait(450); if (id !== turn) return; c.classList.remove('down', 'in'); c.style.opacity = 1 }
}
function fit() {
  const g = $('game').getBoundingClientRect(), f = $('fHeat').getBoundingClientRect(), b = $('board').getBoundingClientRect()
  const intro = $('game').classList.contains('introing'), wide = innerWidth >= 900
  $('foeCards').style.bottom = `${g.bottom - b.top + 8}px`
  stage?.frame(intro ? 20 : f.bottom - g.top + 4, intro ? g.height * (wide ? 0.86 : 0.62) : b.top - g.top + (wide ? 26 : 22), intro && wide ? 0.17 : 0)
}
function intro(on) { $('game').classList.toggle('introing', on); stage?.intro(on); fit() }
async function pick(id, withIntro = true) {
  foe = id
  document.documentElement.style.setProperty('--foe', FOES[id].fire)
  reset()
  if (!stage) return
  $('game').classList.remove('ready'); await wait(30)
  if (foe !== id) return
  stage.show(id); stage.heat(S.theirs); stage.mine(S.mine)
  $('game').classList.add('ready')
  intro(withIntro)
}

$('foes').addEventListener('click', (e) => { const b = e.target.closest('[data-foe]'); if (b) pick(b.dataset.foe) })
$('lang').addEventListener('click', () => { lang = lang === 'ko' ? 'en' : 'ko'; L = lang === 'ko' ? KO : EN; if (S.over) reset(); draw(); fit() })
$('go').addEventListener('click', () => { intro(false); say(3) })
$('acts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'again') reset(); else if (b.id === 'fold') fold(); else choose(+b.dataset.n) })
$('skills').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) skill(b.id.slice(3)) })
$('game').addEventListener('contextmenu', (e) => e.preventDefault())
const MOVES = [['think', '고민'], ['burn', '투지'], ['notice', '눈치챔', 4], ['hit', '맞음'], ['win', '승리', 6], ['fall', '쓰러짐', 5]]
$('motions').innerHTML = MOVES.map(([k, n]) => `<button type="button" data-m="${k}">${n}</button>`).join('')
$('motions').addEventListener('click', async (e) => {
  const k = e.target.dataset.m
  if (!k || !stage) return
  intro(false); reset()
  $('game').scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  const id = turn, line = MOVES.find((m) => m[0] === k)[2]
  if (k === 'burn') stage.heat(6)
  stage.play(k); if (line) say(line)
  await wait(k === 'fall' ? 4000 : 2600)
  if (id === turn) { stage.play('idle'); stage.heat(S.theirs) }
})
$('suits').innerHTML = Object.entries(SUIT).map(([k, [n, d]], i) => `<figure>${face([['A', 'K', '7', 'J'][i], k])}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')
$('cast').innerHTML = Object.values(FOES).map((f) => `<div><dt>${f.ko[0]}</dt>${f.note.map((n) => `<dd>${n}</dd>`).join('')}</div>`).join('')
addEventListener('resize', fit)

document.documentElement.style.setProperty('--foe', FOES[foe].fire)
reset(); fit()
document.fonts?.ready.then(fit)
try {
  const { createStage } = await import('./stage.js')
  stage = createStage($('stage'))
  window.stage = stage
  await pick(foe, false)
  // 나머지 둘은 한가할 때 미리 빚어 둔다
  for (const k of Object.keys(FOES)) { await wait(900); stage.build(k) }
} catch (e) {
  console.error(e); $('load').textContent = L.failed
}
