import type { LocationDef } from './types';

export const LOCATION_LIST: LocationDef[] = [
  {
    id: 'guandu',
    region: '官渡',
    epithet: '乌巢',
    text: '此区域所有卡牌 +1 战力。',
    effect: { kind: 'flatPower', amount: 1 },
  },
  {
    id: 'chibi',
    region: '赤壁',
    epithet: '连环',
    text: '此区域卡牌费用 +1，战力 +2。',
    effect: { kind: 'costUpPowerUp', costDelta: 1, power: 2 },
  },
  {
    id: 'hulao',
    region: '虎牢关',
    epithet: '单骑',
    text: '此区域每方只能放置 1 张牌。',
    effect: { kind: 'capacityPerSide', capacity: 1 },
  },
  {
    id: 'changban',
    region: '长坂坡',
    epithet: '孤军',
    text: '若你在此区域仅有一张牌，该牌 +3 战力。',
    effect: { kind: 'loneCardBonus', amount: 3 },
  },
  {
    id: 'wuzhang',
    region: '五丈原',
    epithet: '禳星',
    text: '揭示时：双方各抽 1 张牌。',
    effect: { kind: 'revealDraw', count: 1 },
  },
  {
    id: 'jingzhou',
    region: '荆州',
    epithet: '必争',
    text: '判定归属时，此区域领先一方 +2 战力，并计入总战力。',
    effect: { kind: 'leaderBonus', amount: 2 },
  },
  {
    id: 'xuchang',
    region: '许昌',
    epithet: '奉诏',
    text: '此区域卡牌费用 -1（最低为 0）。',
    effect: { kind: 'costDelta', amount: -1 },
  },
  {
    id: 'jianye',
    region: '建业',
    epithet: '固守',
    text: '此区域卡牌无法被摧毁。',
    effect: { kind: 'immuneToDestroy' },
  },
  {
    id: 'yiling',
    region: '夷陵',
    epithet: '联军',
    text: '你在此区域每有一种不同势力的牌，己方在此区域的卡牌 +1 战力。',
    effect: { kind: 'factionDiversityBonus', amount: 1 },
  },
  {
    id: 'jieting',
    region: '街亭',
    epithet: '断汲',
    text: '此区域所有卡牌 -1 战力。',
    effect: { kind: 'flatPower', amount: -1 },
  },
  {
    id: 'hanzhong',
    region: '汉中',
    epithet: '屯田',
    text: '第 4 回合起，此区域所有卡牌 +1 战力。',
    effect: { kind: 'flatPower', amount: 1, fromTurn: 4 },
  },
  {
    id: 'hefei',
    region: '合肥',
    epithet: '守军',
    text: '揭示时：双方各在此区域获得一张 0 费 1 战力的「守军」。',
    effect: { kind: 'revealGarrison', token: 'token_garrison' },
  },
];

export const LOCATION_MAP: Readonly<Record<string, LocationDef>> = Object.freeze(
  Object.fromEntries(LOCATION_LIST.map((l) => [l.id, l])),
);

export function getLocationDef(id: string): LocationDef {
  const def = LOCATION_MAP[id];
  if (!def) throw new Error(`未知地点: ${id}`);
  return def;
}

export function locationFullName(def: LocationDef): string {
  return `${def.region}·${def.epithet}`;
}
