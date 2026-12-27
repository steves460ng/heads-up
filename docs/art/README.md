# 예시 이미지

게임의 실제 화면과 그림을 만드는 코드다. 이미지와 문서가 다르면 문서를 따른다.

| 파일 | 내용 |
| --- | --- |
| `painted.png` | 판타지의 실제 화면. 첫 화면, 상대 소개, 전투, 내가 투지 3, 상대가 투지 2 |
| `painted-themes.png` | SF, 아포칼립스, 크툴루의 실제 화면. 상대 소개, 전투, 투지를 불태우는 순간 |
| `readme/` | 저장소 `README.md`의 족보와 스킬 일람표, 문서에 넣는 인물(`cast-*.jpg`)과 문양(`suits.jpg`) 그림 |

파비콘은 `public/favicon.svg`를 고친 뒤 `node docs/art/source/favicon.mjs`로 PNG를 다시 만든다.

`readme/`의 그림과 저장소 `README.md`의 일람표는 `source/readme.ts`가 게임의 수치, 문구, 카드 그림, 아이콘에서 만든다. 그림을 찍을 때 Playwright와 Chromium을 쓴다. 족보 위력, 스킬, 테마, 카드 그림을 바꾸면 저장소 맨 위에서 `node docs/art/source/readme.ts`를 다시 실행한다.

`source/painted/`는 네 테마의 배경, 카드, 초상을 굽는 코드다. `npm run dev`를 켜 두고 `node docs/art/source/painted/bake.mjs 'theme=sf'`처럼 테마를 골라 실행한다. 인물의 몸짓은 같은 폴더의 `rig.html`에서 본다.

`icon-concepts/`에는 앱 아이콘을 새로 그리려고 만든 시안 A, B, C와 A를 두 장으로 펼친 A2, 뒷장만 살짝 비치는 A3이 있다. 아직 고르지 않았고 게임에는 쓰지 않는다. `node docs/art/icon-concepts/sheet.mjs`로 비교표를 다시 만든다.
