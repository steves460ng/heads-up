// 그림을 다시 굽는다: 이 폴더를 정적 서버로 연 뒤 `node bake.mjs http://localhost:포트/bake.html`
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage()
await p.goto(process.argv[2])
await p.waitForFunction('window.done', null, { timeout: 300000 })
for (const [name, url] of Object.entries(await p.evaluate('window.out'))) writeFileSync(new URL(`art/${name}`, import.meta.url), Buffer.from(url.split(',')[1], 'base64'))
await b.close()
