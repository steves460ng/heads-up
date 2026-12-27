/** 빌드한 파일의 목록을 서비스 워커에 넣어 dist/sw.js를 만든다. */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/** 게임을 하는 데 필요 없는 것: 라이선스 글, 서비스 워커를 쓰는 브라우저라면 부르지 않는 옛 글꼴 형식 */
const SKIP = /^sw\.js$|\.txt$|\.woff$/

export function offline(): Plugin {
  let out = 'dist'
  return {
    name: 'offline',
    apply: 'build',
    configResolved: (config) => {
      out = join(config.root, config.build.outDir)
    },
    closeBundle: {
      order: 'post',
      sequential: true,
      handler() {
        const files = readdirSync(out, { recursive: true, withFileTypes: true })
          .filter((f) => f.isFile())
          .map((f) => join(f.parentPath, f.name).slice(out.length + 1).replaceAll('\\', '/'))
          .filter((f) => !SKIP.test(f))
          .sort()
        const code = readFileSync(new URL('sw.js', import.meta.url), 'utf8')
        const hash = createHash('sha256').update(code)
        for (const f of files) hash.update(f).update(readFileSync(join(out, f)))
        writeFileSync(
          join(out, 'sw.js'),
          code.replace("'__VERSION__'", `'${hash.digest('hex').slice(0, 12)}'`).replace("['__FILES__']", JSON.stringify(files)),
        )
      },
    },
  }
}
