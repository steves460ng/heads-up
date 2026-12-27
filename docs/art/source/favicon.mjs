// public/favicon.svg로 PNG 파비콘을 만든다. 저장소 맨 위에서 `node docs/art/source/favicon.mjs`
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')
const dir = new URL('../../../public/', import.meta.url)
const svg = readFileSync(new URL('favicon.svg', dir), 'utf8')
const browser = await chromium.launch()
const page = await browser.newPage()
// 홈 화면 아이콘은 투명한 곳이 검게 채워지므로 어두운 바탕을 깐다
for (const [file, size, pad, back] of [['favicon.png', 48, 0, 'transparent'], ['apple-touch-icon.png', 180, 14, '#120a08']]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body{margin:0;background:${back}}svg{display:block;box-sizing:border-box;width:${size}px;height:${size}px;padding:${pad}px}</style>${svg}`)
  await page.screenshot({ path: fileURLToPath(new URL(file, dir)), omitBackground: true })
}
await browser.close()
