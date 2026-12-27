// public/favicon.svg로 PNG 파비콘을 만든다. 저장소 맨 위에서 `node docs/art/source/favicon.mjs`
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')
const dir = new URL('../../../public/', import.meta.url)
const svg = readFileSync(new URL('favicon.svg', dir), 'utf8')
const browser = await chromium.launch()
const page = await browser.newPage()
// 홈 화면 아이콘은 휴대폰이 모서리를 깎으므로 네모를 꽉 채운다
for (const [file, size, art] of [['favicon.png', 48, svg], ['apple-touch-icon.png', 180, svg.replace('rx="104"', 'rx="0"')]]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${art}`)
  await page.screenshot({ path: fileURLToPath(new URL(file, dir)), omitBackground: true })
}
await browser.close()
