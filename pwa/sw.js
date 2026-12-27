/*
 * 오프라인 실행. 빌드할 때 pwa/plugin.ts가 VERSION과 FILES를 채운다.
 * 버전마다 캐시를 따로 둔다. 새 버전은 뒤에서 받아 두고, 게임이 모두 닫히거나 화면이 부탁할 때 바꾼다.
 */
const VERSION = '__VERSION__'
/** 이름에 내용의 해시가 있어 바뀌지 않는 파일은 assets/ 아래에 있다 */
const FILES = ['__FILES__']
const PREFIX = 'heads-up:'
const CACHE = PREFIX + VERSION
const AT_ONCE = 6

/** 같은 주소에 다른 게임이 있을 수 있어 우리 것만 고른다. 만든 차례대로 온다. */
const ours = async () => (await caches.keys()).filter((name) => name.startsWith(PREFIX))

async function keep(cache, file) {
  if (await cache.match(file)) return
  const hashed = file.startsWith('assets/')
  if (hashed) {
    for (const name of await ours()) {
      const old = name !== CACHE && (await (await caches.open(name)).match(file))
      if (old) return cache.put(file, old)
    }
  }
  const got = await fetch(file, { cache: hashed ? 'default' : 'no-cache' })
  if (!got.ok) throw new Error(`${got.status} ${file}`)
  if (file === 'index.html') {
    // 배포 직후에는 옛 첫 화면이 올 수 있다. 파일이 맞지 않으면 다음에 다시 받는다.
    const parts = (await got.clone().text()).match(/assets\/[^"']+/g) ?? []
    if (!parts.every((part) => FILES.includes(part))) throw new Error('첫 화면이 이 버전의 것이 아니다')
  }
  await cache.put(file, got)
}

async function keepAll() {
  const cache = await caches.open(CACHE)
  const left = [...FILES]
  const work = async () => {
    for (let file = left.shift(); file !== undefined; file = left.shift()) await keep(cache, file)
  }
  // 하나라도 못 받으면 설치하지 않고 다음에 이어 받는다.
  await Promise.all(Array.from({ length: AT_ONCE }, work))
}

/** 다른 탭이 옛 버전으로 하던 중일 수 있어 바로 앞 버전은 남긴다. */
async function clean() {
  const old = (await ours()).filter((name) => name !== CACHE)
  await Promise.all(old.slice(0, -1).map((name) => caches.delete(name)))
}

async function answer(request) {
  const url = new URL(request.url)
  const home = new URL(self.registration.scope).pathname
  const isHome = request.mode === 'navigate' && (url.pathname === home || url.pathname === `${home}index.html`)
  const cache = await caches.open(CACHE)
  const kept = await cache.match(isHome ? 'index.html' : request)
  if (kept) return kept
  for (const name of await ours()) {
    const old = !isHome && (await (await caches.open(name)).match(request))
    if (old) return old
  }
  return fetch(request)
}

self.addEventListener('install', (e) => e.waitUntil(keepAll()))
self.addEventListener('activate', (e) => e.waitUntil(clean().then(() => self.clients.claim())))
self.addEventListener('message', (e) => {
  if (e.data === 'activate') self.skipWaiting()
})
self.addEventListener('fetch', (e) => {
  if (e.request.method === 'GET' && e.request.url.startsWith(self.registration.scope)) e.respondWith(answer(e.request))
})
