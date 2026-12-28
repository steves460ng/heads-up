/** public/favicon.svg로 PNG 아이콘을 만든다. 저장소 맨 위에서 `node docs/art/source/favicon.mjs` */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const PUBLIC_FOLDER = new URL('../../../public/', import.meta.url)
/** favicon.svg에서 카드의 자리를 정하는 부분 */
const CARDS_PLACE = 'translate(236 256) scale(.95)'
const SMALLER_CARDS_PLACE = 'translate(238 256) scale(.72)'

const svg = readFileSync(new URL('favicon.svg', PUBLIC_FOLDER), 'utf8')
if (!svg.includes(CARDS_PLACE)) throw new Error('favicon.svg에서 카드의 자리를 찾지 못했다')
// 홈 화면 아이콘은 휴대폰이 모서리를 깎으므로 네모를 꽉 채운다
const squareSvg = svg.replace('rx="104"', 'rx="0"')
// 안드로이드는 지름 80%의 원 밖을 잘라 낼 수 있어 카드를 그 안으로 줄인다
const maskableSvg = squareSvg.replace(CARDS_PLACE, SMALLER_CARDS_PLACE)

const icons = [
  { file: 'favicon.png', size: 48, art: svg },
  { file: 'apple-touch-icon.png', size: 180, art: squareSvg },
  { file: 'icon-192.png', size: 192, art: svg },
  { file: 'icon-512.png', size: 512, art: svg },
  { file: 'icon-maskable-512.png', size: 512, art: maskableSvg },
]

const browser = await chromium.launch()
const page = await browser.newPage()
for (const { file, size, art } of icons) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${art}`)
  await page.screenshot({ path: fileURLToPath(new URL(file, PUBLIC_FOLDER)), omitBackground: true })
}
await browser.close()
