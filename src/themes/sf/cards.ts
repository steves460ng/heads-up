import type { CardPack } from '../types.ts'

/** SF 테마의 카드 */
export const sfCards: CardPack = {
  colors: {
    card: { base: '#dce8ec', edge: '#90a8b0' },
  },
  text: {
    ko: {
      suits: {
        damage: { name: '레이저', effect: (n) => `피해 +${n}` },
        resource: { name: '원자로', effect: (n, heat) => `나는 전력 +${n}. 상대는 다음 라운드를 출력 ${heat}로 시작` },
        heal: { name: '나노봇', effect: (n) => `선체 ${n} 회복` },
        disrupt: { name: '해킹', effect: () => '진 쪽은 다음 라운드 첫 선택 때 참기만 가능' },
      },
      round: {
        suitForYou: {
          resource: (n) => `원자로의 힘: 전력 +${n}`,
          heal: (n) => `나노봇의 힘: 선체 ${n} 회복`,
          disrupt: () => '해킹의 힘: 상대는 다음 첫 선택에 참기만',
        },
        suitForFoe: {
          resource: (n) => `상대 원자로의 힘: 출력 ${n}로 시작`,
          heal: (n) => `상대 나노봇의 힘: 선체 ${n} 회복`,
          disrupt: () => '상대 해킹의 힘: 나는 다음 첫 선택에 참기만',
        },
      },
    },
    en: {
      suits: {
        damage: { name: 'Laser', effect: (n) => `Damage +${n}` },
        resource: { name: 'Reactor', effect: (n, heat) => `You gain ${n} energy. A foe starts the next round with ${heat} output` },
        heal: { name: 'Nanobot', effect: (n) => `Repair ${n} hull` },
        disrupt: { name: 'Hack', effect: () => 'The loser can only hold at the first choice next round' },
      },
      round: {
        suitForYou: {
          resource: (n) => `Reactor power: energy +${n}`,
          heal: (n) => `Nanobot power: repair ${n} hull`,
          disrupt: () => 'Hack power: foe must hold first',
        },
        suitForFoe: {
          resource: (n) => `Foe's Reactor: starts with ${n} output`,
          heal: (n) => `Foe's Nanobot: repairs ${n} hull`,
          disrupt: () => "Foe's Hack: you must hold first",
        },
      },
    },
  },
}
