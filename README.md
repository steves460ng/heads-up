# 헤즈업 (Heads Up)

숨은 패로 서로를 읽고 속이는 1:1 카드 전투 로그라이크입니다. 투지를 불태워 상대를 몰아붙이거나, 약한 패로 겁을 줘 물러나게 합니다. 칩, 베팅, 팟은 없습니다.

![게임 화면](docs/art/full-run.png)

성격이 다른 상대 10명 중 5명과 차례로 싸웁니다. 난이도는 5단계이고, 이기면 다음이 열립니다. 난이도별 기록이 남고, 저장 데이터를 파일로 옮길 수 있습니다. 판타지, SF, 아포칼립스 중에서 테마를 고를 수 있습니다. 전체 기획은 [docs/](docs/README.md)에 있습니다.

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
| `src/ui/` | React 화면. 문구, 색, 그림은 테마에서만 받음 |
| `sim/` | 균형 시뮬레이션 |
| `tests/` | 테스트 |
| `docs/` | 기획서, 캐릭터 설정, 예시 이미지 |

새 테마는 `Theme` 타입을 채운 객체를 만들고 `src/themes/index.ts`의 목록에 더합니다. 빠진 항목은 타입 오류가 납니다.

## 라이선스

- 코드: MIT ([LICENSE](LICENSE))
- 글꼴: [Galmuri11](https://github.com/quiple/galmuri) 2.40.3, Copyright (c) Lee Minseo, SIL Open Font License 1.1 ([전문](public/fonts/Galmuri-LICENSE.txt))
