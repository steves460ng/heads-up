// public/favicon.svg로 PNG 아이콘을 만든다. 저장소 맨 위에서 `node docs/art/source/favicon.mjs`
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')
const dir = new URL('../../../public/', import.meta.url)
const svg = readFileSync(new URL('favicon.svg', dir), 'utf8')
const browser = await chromium.launch()
const page = await browser.newPage()
// 홈 화면 아이콘은 휴대폰이 모서리를 깎으므로 네모를 꽉 채운다
const square = svg.replace('rx="104"', 'rx="0"')
// 안드로이드는 지름 80%의 원 밖을 잘라 낼 수 있어 카드를 그 안으로 줄인다
const CARDS = 'translate(236 256) scale(.95)'
if (!svg.includes(CARDS)) throw new Error('favicon.svg에서 카드의 자리를 찾지 못했다')
const maskable = square.replace(CARDS, 'translate(238 256) scale(.72)')
const icons = [
  ['favicon.png', 48, svg], ['apple-touch-icon.png', 180, square],
  ['icon-192.png', 192, svg], ['icon-512.png', 512, svg], ['icon-maskable-512.png', 512, maskable],
]
for (const [file, size, art] of icons) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${art}`)
  await page.screenshot({ path: fileURLToPath(new URL(file, dir)), omitBackground: true })
}
await browser.close()
