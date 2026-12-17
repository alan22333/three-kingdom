import type { Faction } from './types';

export const FACTION_INFO: Record<Faction, { name: string; seal: string; motto: string }> = {
  wei: { name: '魏', seal: '魏', motto: '挟天子以令诸侯' },
  shu: { name: '蜀', seal: '蜀', motto: '汉室宗亲，复兴大业' },
  wu: { name: '吴', seal: '吴', motto: '据江东而争天下' },
  qun: { name: '群', seal: '群', motto: '群雄并起，逐鹿中原' },
};

export const FACTION_ORDER: Faction[] = ['wei', 'shu', 'wu', 'qun'];

export type DeckFaction = Faction | 'mixed';

export interface DeckPreset {
  id: string;
  name: string;
  faction: DeckFaction;
  tagline: string;
  description: string;
  cards: string[];
  preset: boolean;
}

export const PRESET_DECKS: DeckPreset[] = [
  {
    id: 'shu_beifa',
    name: '蜀汉北伐',
    faction: 'shu',
    tagline: '五虎齐出，仁义之师',
    description: '以刘备、关羽、诸葛亮为核心，靠蜀势力互相增益滚起战力雪球。',
    cards: [
      'mizhu',
      'liaohua',
      'huangyueying',
      'pangtong',
      'huangzhong',
      'machao',
      'liubei',
      'zhangfei',
      'zhaoyun',
      'guanyu',
      'jiangwei',
      'zhugeliang',
    ],
    preset: true,
  },
  {
    id: 'wei_tiebi',
    name: '曹魏铁壁',
    faction: 'wei',
    tagline: '严军据守，后发制人',
    description: '以曹操与荀彧强化全军，张郃、郭嘉调度手牌，司马懿后手定乾坤。',
    cards: [
      'caoren',
      'xuhuang',
      'zhangliao',
      'dianwei',
      'zhanghe',
      'guojia',
      'yuejin',
      'caocao',
      'pangde',
      'xunyu',
      'simayi',
      'panfeng',
    ],
    preset: true,
  },
  {
    id: 'wu_shuishi',
    name: '江东水师',
    faction: 'wu',
    tagline: '火攻连营，白衣渡江',
    description: '孙权、孙策与周瑜、陆逊构筑吴势力战线，黄盖、周泰在前线硬碰硬。',
    cards: [
      'ganning',
      'sunshangxiang',
      'taishici',
      'lvmeng',
      'zhoutai',
      'huanggai',
      'sunquan',
      'luxun',
      'sunce',
      'zhouyu',
      'huatuo',
      'yuanshao',
    ],
    preset: true,
  },
  {
    id: 'qun_xiong',
    name: '群雄逐鹿',
    faction: 'qun',
    tagline: '苍天已死，吕布无双',
    description: '纯群势力牌组：貂蝉离间、李儒毒计、张角铺场，最后由吕布一锤定音。',
    cards: [
      'zhangbao',
      'panfeng',
      'diaochan',
      'huatuo',
      'yanliang',
      'gongsunzan',
      'yuanshao',
      'jiling',
      'liru',
      'dongzhuo',
      'lvbu',
      'zhangjiao',
    ],
    preset: true,
  },
  {
    id: 'tianxia_junheng',
    name: '天下均衡',
    faction: 'mixed',
    tagline: '四势名将，攻守兼备',
    description: '各势力精英混编，费用曲线平滑，适合初次出征与尝试不同地区组合。',
    cards: [
      'mizhu',
      'huangyueying',
      'caoren',
      'ganning',
      'zhangliao',
      'dianwei',
      'pangtong',
      'huangzhong',
      'liubei',
      'zhaoyun',
      'sunquan',
      'lvbu',
    ],
    preset: true,
  },
];

export const DEFAULT_DECK_ID = 'tianxia_junheng';

export function getPresetDeck(id: string): DeckPreset {
  const deck = PRESET_DECKS.find((d) => d.id === id);
  if (!deck) throw new Error(`未知预组牌组: ${id}`);
  return deck;
}
