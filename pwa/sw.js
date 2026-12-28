/*
 * 오프라인 실행. 빌드할 때 pwa/plugin.ts가 VERSION과 FILES를 채운다.
 * 버전마다 캐시를 따로 둔다. 새 버전은 뒤에서 받아 두고, 게임이 모두 닫히거나 화면이 부탁할 때 바꾼다.
 */
const VERSION = '__VERSION__'
/** 이름에 내용의 해시가 있어 바뀌지 않는 파일은 assets/ 아래에 있다 */
const FILES = ['__FILES__']
const HASHED_FOLDER = 'assets/'
const HOME_FILE = 'index.html'
const CACHE_PREFIX = 'heads-up:'
const CACHE_NAME = CACHE_PREFIX + VERSION
/** 한꺼번에 받는 파일의 수 */
const PARALLEL_DOWNLOADS = 6

/** 같은 주소에 다른 게임이 있을 수 있어 우리 캐시만 고른다. 만든 차례대로 온다. */
async function listOurCaches() {
  const names = await caches.keys()
  return names.filter((name) => name.startsWith(CACHE_PREFIX))
}

/** 옛 버전의 캐시에서 같은 것을 찾는다. 없으면 undefined */
async function findInOtherCaches(request) {
  for (const name of await listOurCaches()) {
    if (name === CACHE_NAME) continue
    const cache = await caches.open(name)
    const response = await cache.match(request)
    if (response) return response
  }
  return undefined
}

/** 배포 직후에는 옛 첫 화면이 올 수 있다. 파일이 맞지 않으면 다음에 다시 받는다. */
async function checkHomeFile(response) {
  const html = await response.clone().text()
  const usedFiles = html.match(/assets\/[^"']+/g) ?? []
  const isThisVersion = usedFiles.every((file) => FILES.includes(file))
  if (!isThisVersion) throw new Error('첫 화면이 이 버전의 것이 아니다')
}

/** 파일 하나를 내려받는다 */
async function downloadFile(file) {
  const isHashed = file.startsWith(HASHED_FOLDER)
  const response = await fetch(file, { cache: isHashed ? 'default' : 'no-cache' })
  if (!response.ok) throw new Error(`${response.status} ${file}`)
  if (file === HOME_FILE) await checkHomeFile(response)
  return response
}

/** 파일 하나를 캐시에 둔다. 옛 버전이 가진 바뀌지 않는 파일은 다시 받지 않는다 */
async function storeFile(cache, file) {
  if (await cache.match(file)) return
  const previous = file.startsWith(HASHED_FOLDER) ? await findInOtherCaches(file) : undefined
  await cache.put(file, previous ?? (await downloadFile(file)))
}

/** 게임에 필요한 파일을 모두 받아 둔다 */
async function storeAllFiles() {
  const cache = await caches.open(CACHE_NAME)
  const waiting = [...FILES]
  const storeWaitingFiles = async () => {
    while (waiting.length > 0) await storeFile(cache, waiting.shift())
  }
  // 하나라도 못 받으면 설치하지 않고 다음에 이어 받는다.
  await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, storeWaitingFiles))
}

/** 다른 탭이 옛 버전으로 하던 중일 수 있어 바로 앞 버전은 남긴다. */
async function deleteOldCaches() {
  const names = await listOurCaches()
  const oldNames = names.filter((name) => name !== CACHE_NAME)
  await Promise.all(oldNames.slice(0, -1).map((name) => caches.delete(name)))
}

/** 첫 화면을 여는 요청인지 */
function isHomeRequest(request) {
  const { pathname } = new URL(request.url)
  const home = new URL(self.registration.scope).pathname
  return request.mode === 'navigate' && (pathname === home || pathname === `${home}${HOME_FILE}`)
}

/** 받아 둔 것으로 답하고, 없으면 옛 버전의 것을, 그것도 없으면 인터넷에서 가져온다 */
async function answerRequest(request) {
  const cache = await caches.open(CACHE_NAME)
  const isHome = isHomeRequest(request)
  const stored = await cache.match(isHome ? HOME_FILE : request)
  if (stored) return stored
  // 옛 첫 화면은 옛 파일을 부르므로 쓰지 않는다.
  const previous = isHome ? undefined : await findInOtherCaches(request)
  return previous ?? fetch(request)
}

/** 새 버전이 자리를 잡으면 열려 있는 화면도 바로 맡는다 */
async function takeOver() {
  await deleteOldCaches()
  await self.clients.claim()
}

self.addEventListener('install', (event) => event.waitUntil(storeAllFiles()))
self.addEventListener('activate', (event) => event.waitUntil(takeOver()))
self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting()
})
self.addEventListener('fetch', (event) => {
  const { request } = event
  const isOurs = request.method === 'GET' && request.url.startsWith(self.registration.scope)
  if (isOurs) event.respondWith(answerRequest(request))
})
