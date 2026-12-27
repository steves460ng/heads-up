// 시안 비교표를 만든다. 저장소 맨 위에서 `node docs/art/icon-concepts/sheet.mjs`
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')
const uri = (path, type) => `data:${type};base64,${readFileSync(new URL(path, import.meta.url)).toString('base64')}`
const rows = [
  ['지금', '금테 카드 위의 불꽃', uri('../../../public/apple-touch-icon.png', 'image/png'), uri('../../../public/favicon.svg', 'image/svg+xml')],
  ...[['A', '타오르는 숨긴 카드', 'a-burning-card'], ['A2', '펼쳐 든 두 장', 'a2-fanned-cards'], ['A3', '살짝 비치는 둘째 장', 'a3-peeking-card'], ['B', '카드 뒤의 눈빛', 'b-poker-face'], ['C', '마주 선 두 얼굴', 'c-face-off']]
    .map(([id, name, file]) => [id, name, uri(`${file}.svg`, 'image/svg+xml')]),
]
const tab = (src, dark) => `<div class="tab ${dark ? 'dark' : ''}"><img src="${src}" width="16" height="16">Heads-up</div>`
// `지금 A A2`처럼 적으면 그 시안만 넣는다
const only = process.argv.slice(2)
const html = `<style>
body{margin:0;padding:28px;width:744px;background:#ece9e4;color:#1d1a1f;font:15px 'Noto Sans CJK KR',sans-serif}
.row{display:flex;align-items:center;gap:26px;padding:18px 0;border-top:1px solid #c9c4bc}.row:first-child{border:0}
.big{border-radius:22.5%;display:block}h2{margin:0 0 10px;font-size:19px}
.home{display:flex;gap:16px;align-items:center;padding:14px;border-radius:14px;background:#51708c}.home img{border-radius:22.5%}
.r{border-radius:50%!important}.tabs{display:flex;flex-direction:column;gap:8px}
.tab{display:flex;gap:8px;align-items:center;width:112px;padding:7px 10px;border-radius:8px;background:#fff;font-size:12px}.dark{background:#2b2c30;color:#eee}
.tab img{border-radius:3px}.sizes{display:flex;gap:18px;align-items:center}</style>
${rows.filter(([id]) => !only.length || only.includes(id)).map(([id, name, src, fav = src]) => `<div class="row"><img class="big" src="${src}" width="200" height="200"><div><h2>${id} · ${name}</h2><div class="sizes"><div class="home"><img src="${src}" width="60" height="60"><img class="r" src="${src}" width="60" height="60"><img src="${src}" width="32" height="32"></div><div class="tabs">${tab(fav)}${tab(fav, 1)}</div></div></div></div>`).join('')}`
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 2 })
await page.setContent(html, { waitUntil: 'load' })
await page.screenshot({ path: fileURLToPath(new URL('comparison.png', import.meta.url)), fullPage: true })
await browser.close()
