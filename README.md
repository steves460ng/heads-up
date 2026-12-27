# 헤즈업 (Heads Up)

숨은 패로 서로를 읽고 속이는 1:1 카드 전투 로그라이크입니다. 투지를 불태워 상대를 몰아붙이거나, 약한 패로 겁을 줘 물러나게 합니다.

![게임 화면](docs/art/painted.png)

성격이 다른 상대 10명 중 5명과 차례로 싸웁니다. 난이도는 5단계이고, 이기면 다음이 열립니다. 난이도별 기록이 남고, 저장 데이터를 파일로 옮길 수 있습니다. 판타지, SF, 아포칼립스, 크툴루 중에서 테마를 고를 수 있습니다.

## 족보

손과 가운데 카드로 만든 가장 높은 족보로 겨룹니다. 위에 있을수록 셉니다. 위력은 패를 공개해 이겼을 때 주는 피해의 바탕이고, 여기에 투지와 문양의 힘이 더해집니다. 테두리를 두른 카드가 족보를 만든 카드입니다.

<!-- 족보 표: docs/art/source/readme.ts가 만듦 -->

| 족보 | 위력 | 예시 |
| --- | --- | --- |
| **스트레이트 플러시** | 25 | <img src="docs/art/readme/hand-straightFlush.png" width="296" alt="드래곤 10, 드래곤 J, 드래곤 Q, 드래곤 K, 드래곤 A"> |
| **포카드** | 18 | <img src="docs/art/readme/hand-fourOfAKind.png" width="296" alt="드래곤 8, 타이거 8, 피닉스 8, 크라켄 8, 드래곤 K"> |
| **풀하우스** | 14 | <img src="docs/art/readme/hand-fullHouse.png" width="296" alt="드래곤 J, 피닉스 J, 크라켄 J, 타이거 4, 드래곤 4"> |
| **플러시** | 12 | <img src="docs/art/readme/hand-flush.png" width="296" alt="피닉스 2, 피닉스 5, 피닉스 8, 피닉스 J, 피닉스 K"> |
| **스트레이트** | 10 | <img src="docs/art/readme/hand-straight.png" width="296" alt="타이거 6, 드래곤 7, 크라켄 8, 피닉스 9, 타이거 10"> |
| **트리플** | 8 | <img src="docs/art/readme/hand-threeOfAKind.png" width="296" alt="드래곤 9, 타이거 9, 크라켄 9, 피닉스 K, 타이거 5"> |
| **투 페어** | 6 | <img src="docs/art/readme/hand-twoPair.png" width="296" alt="타이거 K, 크라켄 K, 드래곤 7, 피닉스 7, 타이거 4"> |
| **원 페어** | 4 | <img src="docs/art/readme/hand-onePair.png" width="296" alt="드래곤 Q, 피닉스 Q, 타이거 9, 크라켄 6, 드래곤 2"> |
| **하이 카드** | 2 | <img src="docs/art/readme/hand-highCard.png" width="296" alt="드래곤 A, 타이거 J, 피닉스 8, 크라켄 5, 드래곤 3"> |

<!-- 족보 표 끝 -->

## 스킬

한 런에서 3개까지 갖습니다. 마나를 쓰는 스킬은 한 라운드에 하나만 쓸 수 있고, 자동 스킬은 조건이 맞으면 저절로 발동합니다.

<!-- 스킬 표: docs/art/source/readme.ts가 만듦 -->

| 스&NoBreak;킬&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | 비&NoBreak;용&nbsp;&nbsp;&nbsp;&nbsp; | 효과 |
| --- | --- | --- |
| <img src="docs/art/readme/skill-fantasy-addCard.png" width="48" alt=""><br>**그림자손** | 마나 3 | 가운데 카드가 4장일 때까지, 숨긴 카드 1장을 손에 더한다. 족보에는 손에서 2장까지만 쓴다. 숨긴 카드는 라운드마다 바뀐다. 쓸 때마다 들킬 확률이 오른다. |
| <img src="docs/art/readme/skill-fantasy-raiseRank.png" width="48" alt=""><br>**랭크업** | 마나 1 | 가운데 카드가 3장일 때까지, 손 카드 1장의 숫자를 1 올린다. |
| <img src="docs/art/readme/skill-fantasy-changeSuit.png" width="48" alt=""><br>**문양 변경** | 마나 1 | 가운데 카드가 4장일 때까지, 손 카드 1장의 문양을 바꾼다. |
| <img src="docs/art/readme/skill-fantasy-swapCard.png" width="48" alt=""><br>**운명 교환** | 마나 2 | 가운데 카드가 4장일 때까지, 손 카드 1장을 버리고 새로 1장 뽑는다. |
| <img src="docs/art/readme/skill-fantasy-peekCard.png" width="48" alt=""><br>**꿰뚫는 눈** | 마나 2 | 이번 라운드 동안 상대 카드 1장을 본다. 상대는 눈치채지 못한다. |
| <img src="docs/art/readme/skill-fantasy-extraDamage.png" width="48" alt=""><br>**강타** | 자동 | 패를 공개해 이기면 피해 +4 |
| <img src="docs/art/readme/skill-fantasy-reduceDamage.png" width="48" alt=""><br>**방패** | 자동 | 패를 공개해 지면 피해가 1/3 줄어든다 |
| <img src="docs/art/readme/skill-fantasy-foldBonus.png" width="48" alt=""><br>**추격** | 자동 | 상대가 후퇴하면 피해 +3 |
| <img src="docs/art/readme/skill-fantasy-healOnWin.png" width="48" alt=""><br>**흡수** | 자동 | 패를 공개해 이기면 준 피해의 1/3만큼 체력 회복 |
| <img src="docs/art/readme/skill-fantasy-surviveOnce.png" width="48" alt=""><br>**기사회생** | 자동 (희귀) | 쓰러질 때 체력 10으로 버틴다. 한 런에 1회. |

<!-- 스킬 표 끝 -->

테마를 바꾸면 이름과 그림만 달라집니다. 같은 줄은 효과와 비용이 같은 스킬입니다.

<!-- 테마별 스킬 표: docs/art/source/readme.ts가 만듦 -->

| 판타지 | SF | 아포칼립스 | 크툴루 |
| --- | --- | --- | --- |
| <img src="docs/art/readme/skill-fantasy-addCard.png" width="48" alt=""><br>그림자손 | <img src="docs/art/readme/skill-sf-addCard.png" width="48" alt=""><br>데이터 조작 | <img src="docs/art/readme/skill-apocalypse-addCard.png" width="48" alt=""><br>소매치기 | <img src="docs/art/readme/skill-cthulhu-addCard.png" width="48" alt=""><br>밀반입 |
| <img src="docs/art/readme/skill-fantasy-raiseRank.png" width="48" alt=""><br>랭크업 | <img src="docs/art/readme/skill-sf-raiseRank.png" width="48" alt=""><br>오버클럭 | <img src="docs/art/readme/skill-apocalypse-raiseRank.png" width="48" alt=""><br>개조 | <img src="docs/art/readme/skill-cthulhu-raiseRank.png" width="48" alt=""><br>의식 |
| <img src="docs/art/readme/skill-fantasy-changeSuit.png" width="48" alt=""><br>문양 변경 | <img src="docs/art/readme/skill-sf-changeSuit.png" width="48" alt=""><br>재프로그래밍 | <img src="docs/art/readme/skill-apocalypse-changeSuit.png" width="48" alt=""><br>재활용 | <img src="docs/art/readme/skill-cthulhu-changeSuit.png" width="48" alt=""><br>변이 |
| <img src="docs/art/readme/skill-fantasy-swapCard.png" width="48" alt=""><br>운명 교환 | <img src="docs/art/readme/skill-sf-swapCard.png" width="48" alt=""><br>재전송 | <img src="docs/art/readme/skill-apocalypse-swapCard.png" width="48" alt=""><br>물물교환 | <img src="docs/art/readme/skill-cthulhu-swapCard.png" width="48" alt=""><br>뒤바뀐 꿈 |
| <img src="docs/art/readme/skill-fantasy-peekCard.png" width="48" alt=""><br>꿰뚫는 눈 | <img src="docs/art/readme/skill-sf-peekCard.png" width="48" alt=""><br>스캔 | <img src="docs/art/readme/skill-apocalypse-peekCard.png" width="48" alt=""><br>망원경 | <img src="docs/art/readme/skill-cthulhu-peekCard.png" width="48" alt=""><br>예지몽 |
| <img src="docs/art/readme/skill-fantasy-extraDamage.png" width="48" alt=""><br>강타 | <img src="docs/art/readme/skill-sf-extraDamage.png" width="48" alt=""><br>과충전 | <img src="docs/art/readme/skill-apocalypse-extraDamage.png" width="48" alt=""><br>쇠파이프 | <img src="docs/art/readme/skill-cthulhu-extraDamage.png" width="48" alt=""><br>저주 |
| <img src="docs/art/readme/skill-fantasy-reduceDamage.png" width="48" alt=""><br>방패 | <img src="docs/art/readme/skill-sf-reduceDamage.png" width="48" alt=""><br>방어막 | <img src="docs/art/readme/skill-apocalypse-reduceDamage.png" width="48" alt=""><br>고철판 | <img src="docs/art/readme/skill-cthulhu-reduceDamage.png" width="48" alt=""><br>수호 부적 |
| <img src="docs/art/readme/skill-fantasy-foldBonus.png" width="48" alt=""><br>추격 | <img src="docs/art/readme/skill-sf-foldBonus.png" width="48" alt=""><br>추적탄 | <img src="docs/art/readme/skill-apocalypse-foldBonus.png" width="48" alt=""><br>사냥개 | <img src="docs/art/readme/skill-cthulhu-foldBonus.png" width="48" alt=""><br>미행 |
| <img src="docs/art/readme/skill-fantasy-healOnWin.png" width="48" alt=""><br>흡수 | <img src="docs/art/readme/skill-sf-healOnWin.png" width="48" alt=""><br>자가 수리 | <img src="docs/art/readme/skill-apocalypse-healOnWin.png" width="48" alt=""><br>붕대 | <img src="docs/art/readme/skill-cthulhu-healOnWin.png" width="48" alt=""><br>진정제 |
| <img src="docs/art/readme/skill-fantasy-surviveOnce.png" width="48" alt=""><br>기사회생 | <img src="docs/art/readme/skill-sf-surviveOnce.png" width="48" alt=""><br>비상 전원 | <img src="docs/art/readme/skill-apocalypse-surviveOnce.png" width="48" alt=""><br>구사일생 | <img src="docs/art/readme/skill-cthulhu-surviveOnce.png" width="48" alt=""><br>심연의 계약 |

<!-- 테마별 스킬 표 끝 -->

## 실행

Node.js 22.18 이상이 필요합니다.

```bash
npm install
npm run dev
```

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm test` | 로직, 저장, 테마 테스트 |
| `npm run sim -- [전투 수] [시드]` | AI끼리 싸우는 균형 시뮬레이션 (기본 1000번, 시드 1. 약 2분) |
| `npm run build` | 타입 검사와 배포용 빌드 (`dist/`) |

## 구조

| 폴더 | 내용 |
| --- | --- |
| `src/core/` | 화면과 분리된 순수 로직. 조정할 수치는 모두 `config.ts`에 있음 |
| `src/themes/` | 테마의 타입(`types.ts`), 네 테마(`fantasy/`, `sf/`, `apocalypse/`, `cthulhu/`), 함께 쓰는 문구와 붓(`common/`) |
| `src/stage/` | 3D 인물을 빚고 움직이는 무대. 인물은 테마가 넘겨줌 |
| `src/ui/` | React 화면. 문구, 색, 그림은 테마에서만 받음 |
| `sim/` | 균형 시뮬레이션 |
| `tests/` | 테스트 |
| `docs/` | 기획서, 캐릭터 설정, 예시 이미지 |

새 테마는 `Theme` 타입을 채운 객체를 만들고 `src/themes/index.ts`의 목록에 더합니다. 빠진 항목은 타입 오류가 납니다.

## 라이선스

- 코드: MIT ([LICENSE](LICENSE))
- 글꼴: [Galmuri11](https://github.com/quiple/galmuri) 2.40.3, Copyright (c) Lee Minseo, SIL Open Font License 1.1 ([전문](public/fonts/Galmuri-LICENSE.txt))
- 글꼴: Hahmlet ([전문](public/fonts/Hahmlet-LICENSE.txt)), 고운돋움 ([전문](public/fonts/GowunDodum-LICENSE.txt)), Cinzel ([전문](public/fonts/Cinzel-LICENSE.txt)), 도현 ([전문](public/fonts/DoHyeon-LICENSE.txt)), Orbitron ([전문](public/fonts/Orbitron-LICENSE.txt)), 검은고딕 ([전문](public/fonts/BlackHanSans-LICENSE.txt)), Black Ops One ([전문](public/fonts/BlackOpsOne-LICENSE.txt)), 송명 ([전문](public/fonts/SongMyung-LICENSE.txt)). 모두 SIL Open Font License 1.1
- 3D: [three.js](https://threejs.org), MIT
