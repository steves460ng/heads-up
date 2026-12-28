/** 빌드한 파일의 목록을 서비스 워커에 넣어 dist/sw.js를 만든다. */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import type { Plugin } from 'vite'

const WORKER_FILE = 'sw.js'
const VERSION_LENGTH = 12
/** 게임을 하는 데 필요 없는 것: 라이선스 글, 서비스 워커를 쓰는 브라우저라면 부르지 않는 옛 글꼴 형식 */
const UNNEEDED_FILES = /^sw\.js$|\.txt$|\.woff$/

/** 빌드가 끝나면 서비스 워커를 만드는 Vite 플러그인 */
export function offline(): Plugin {
  let outputFolder = 'dist'
  return {
    name: 'offline',
    apply: 'build',
    configResolved: (config) => {
      outputFolder = join(config.root, config.build.outDir)
    },
    closeBundle: {
      order: 'post',
      sequential: true,
      handler: () => writeWorker(outputFolder),
    },
  }
}

/** 오프라인에 필요한 파일. 주소로 쓰므로 어느 운영체제에서나 /로 나눈다 */
function listNeededFiles(folder: string): string[] {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).replaceAll(sep, '/'))
    .filter((file) => !UNNEEDED_FILES.test(file))
    .sort()
}

/** 파일이 하나라도 바뀌면 달라지는 버전 */
function computeVersion(folder: string, files: readonly string[], workerCode: string): string {
  const hash = createHash('sha256').update(workerCode)
  for (const file of files) hash.update(file).update(readFileSync(join(folder, file)))
  return hash.digest('hex').slice(0, VERSION_LENGTH)
}

/** 서비스 워커의 빈칸을 채워 빌드 폴더에 쓴다 */
function writeWorker(folder: string) {
  const template = readFileSync(new URL(WORKER_FILE, import.meta.url), 'utf8')
  const files = listNeededFiles(folder)
  const version = computeVersion(folder, files, template)
  const code = template.replace("'__VERSION__'", `'${version}'`).replace("['__FILES__']", JSON.stringify(files))
  writeFileSync(join(folder, WORKER_FILE), code)
}
