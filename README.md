# heads-up

숨은 패로 서로를 읽고 속이는 1:1 카드 전투 로그라이크 프로토타입입니다. 칩, 베팅, 팟은 없습니다.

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
| `npm run sim -- [전투 수] [시드]` | AI끼리 싸우는 균형 시뮬레이션 (기본 1000번, 시드 1) |
| `npm run build` | 타입 검사와 배포용 빌드 (`dist/`) |

## 구조

| 폴더 | 내용 |
| --- | --- |
| `src/core/` | 화면과 분리된 순수 로직. 조정할 수치는 모두 `config.ts`에 있음 |
| `src/themes/` | 테마의 타입(`types.ts`)과 신수 테마(`beasts/`) |
| `src/ui/` | React 화면. 문구, 색, 그림은 테마에서만 받음 |
| `sim/` | 균형 시뮬레이션 |
| `tests/` | 테스트 |

새 테마는 `Theme` 타입을 채운 객체를 만들고 `src/main.tsx`에서 바꿔 끼웁니다. 빠진 항목은 타입 오류가 납니다.

## 라이선스

- 코드: MIT ([LICENSE](LICENSE))
- 글꼴: [Galmuri11](https://github.com/quiple/galmuri) 2.40.3, Copyright (c) Lee Minseo, SIL Open Font License 1.1 ([전문](public/fonts/Galmuri-LICENSE.txt))
