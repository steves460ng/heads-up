# 예시 이미지

화면 배치와 그림의 출발점이다. 더 좋게 바꿔도 된다. 게임에 그대로 넣지 말고 코드로 다시 그린다. 이미지와 문서가 다르면 문서를 따른다.

| 파일 | 내용 |
| --- | --- |
| `prototype.png` | 프로토타입의 실제 화면 |
| `painted.png` | 판타지의 실제 화면. 첫 화면, 상대 소개, 전투, 내가 투지 3, 상대가 투지 2 |
| `painted-themes.png` | SF, 아포칼립스, 크툴루의 실제 화면. 상대 소개, 전투, 투지를 불태우는 순간 |
| `full-run.png` | 판타지를 도트로 그리던 때의 실제 화면 |
| `fantasy-expressions.png` | 게임에 들어간 판타지 10명의 표정 4가지 |
| `sf-expressions.png`, `apocalypse-expressions.png` | 게임에 들어간 SF와 아포칼립스 10명씩의 표정 4가지 |
| `cthulhu-expressions.png` | 게임에 들어간 크툴루 10명의 표정 4가지 |
| `readme/` | 저장소 `README.md`의 족보와 스킬 일람표에 쓰는 그림 |
| `themes.png` | SF와 아포칼립스의 실제 화면 |
| `battle-motion.png` | 프리플롭, 투지, 스킬, 쇼다운, 쓰러뜨리는 순간의 실제 화면 |
| `battle-screens.png` | 전투, 라운드 결과, 거래소 |
| `cards-and-first-opponents.png` | 신수 카드 52장, 프로토타입 상대 2명의 표정 4가지 |
| `fantasy-four-expressions.png` | 쿠르그(오크), 알든 경(기사), 삐끗(고블린), 이끼눈(가고일)의 표정 4가지 |
| `fantasy-cast.png` | 판타지 10명 |
| `theme-suits.png` | 판타지, SF, 아포칼립스의 카드 심볼 12개 |
| `theme-suits.json` | SF와 아포칼립스 심볼의 도트와 색 원본. 게임은 각 테마 폴더의 `cards.ts`를 쓴다 |
| `sf-cast.png` | SF 10명의 처음 그림 |
| `apocalypse-cast.png` | 아포칼립스 10명의 처음 그림 |

파비콘(`public/favicon.svg`, `favicon.png`, `apple-touch-icon.png`)은 `source/favicon.py`가 만든다. pillow만 있으면 된다.

`readme/`의 그림과 저장소 `README.md`의 일람표는 `source/readme.ts`가 게임의 수치, 문구, 카드 그림, 아이콘에서 만든다. 그림을 찍을 때 Playwright와 Chromium을 쓴다. 족보 위력, 스킬, 테마, 카드 그림을 바꾸면 저장소 맨 위에서 `node docs/art/source/readme.ts`를 다시 실행한다.

`source/painted/`는 네 테마의 배경, 카드, 초상을 굽는 코드다. `npm run dev`를 켜 두고 `node docs/art/source/painted/bake.mjs 'theme=sf'`처럼 테마를 골라 실행한다. 인물의 몸짓은 같은 폴더의 `rig.html`에서 본다.

`source/`의 나머지는 이미지를 그린 Python 코드다. 얼굴의 도트 좌표와 색을 옮길 때 참고한다.

실행하려면 `source/`에서 `pip install pillow`, `npm pack galmuri`를 한 뒤 압축을 `font/`에 풀어 `font/package/dist/Galmuri11.ttf`가 있게 한다. `python draw2.py`, `python mon.py`, `python cast.py`, `python suits.py`가 이미지를 만든다. 결과 파일 이름은 위 표와 다르다. `draw.py`는 이전 포커판 그림이지만 다른 코드가 앞부분을 가져다 쓰므로 필요하다.
