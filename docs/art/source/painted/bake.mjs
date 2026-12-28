/**
 * 그림을 다시 굽는다. 저장소 맨 위에서 `npm run dev`를 켜 두고 `node docs/art/source/painted/bake.mjs`
 * 다른 테마는 'theme=sf'처럼 고른다.
 * 일부만 구우려면 `node docs/art/source/painted/bake.mjs 'theme=sf&walls=rock&faces=rock'`.
 * 초상은 배경을 쓰므로 배경을 먼저 굽는다.
 */
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const BAKE_TIMEOUT = 300_000

const query = process.argv[2] ?? ''
const theme = new URLSearchParams(query).get('theme') ?? 'fantasy'
const devServer = process.env.DEV ?? 'http://localhost:5173'
const artFolder = new URL(`../../../../src/themes/${theme}/painted/art/`, import.meta.url)

// 그래픽 카드가 없는 곳에서도 같은 그림이 나오게 소프트웨어로 그린다.
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
page.on('pageerror', (error) => {
  console.error(error.stack)
  process.exit(1)
})
await page.goto(`${devServer}/docs/art/source/painted/bake.html?${query}`)
await page.waitForFunction('window.isDone', null, { timeout: BAKE_TIMEOUT })

const images = await page.evaluate('window.bakedImages')
for (const [name, dataUrl] of Object.entries(images)) {
  const base64 = dataUrl.split(',')[1]
  writeFileSync(new URL(name, artFolder), Buffer.from(base64, 'base64'))
}
await browser.close()
