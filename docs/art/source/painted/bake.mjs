// 그림을 다시 굽는다. 저장소 맨 위에서 `npm run dev`를 켜 두고 `node docs/art/source/painted/bake.mjs`
// 다른 테마는 'theme=sf'처럼 고른다.
// 일부만 구우려면 `node docs/art/source/painted/bake.mjs 'theme=sf&walls=rock&faces=rock'`. 초상은 배경을 쓰므로 배경을 먼저 굽는다.
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const theme = new URLSearchParams(process.argv[2]).get('theme') ?? 'fantasy'
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage()
p.on('pageerror', (e) => { console.error(e.stack); process.exit(1) })
const base = process.env.DEV ?? 'http://localhost:5173'
await p.goto(`${base}/docs/art/source/painted/bake.html?${process.argv[2] ?? ''}`)
await p.waitForFunction('window.done', null, { timeout: 300000 })
for (const [name, url] of Object.entries(await p.evaluate('window.out'))) writeFileSync(new URL(`../../../../src/themes/${theme}/painted/art/${name}`, import.meta.url), Buffer.from(url.split(',')[1], 'base64'))
await b.close()
