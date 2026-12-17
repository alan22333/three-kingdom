/**
 * 美术主题：汉代漆器 × 错金兵符 × 木刻版画人物志
 * 所有颜色与派生工具集中于此，卡面 / 地点 / 主视觉三套插画共用同一套色板。
 */

export type Faction = 'wei' | 'shu' | 'wu' | 'qun';

export const P = {
  ink: '#0c1412',
  inkSoft: '#182320',
  lacquer: '#1b0f0d',
  lacquerSoft: '#2c1813',
  gold: '#c9a25a',
  goldLight: '#efd18f',
  goldDark: '#806237',
  cinnabar: '#c8452f',
  cinnabarDark: '#7a2a1c',
  cinnabarLight: '#e87557',
  jade: '#3e9a86',
  jadeDark: '#1b4a41',
  jadeLight: '#7cc6b4',
  ivory: '#e9dfc8',
  ivoryDark: '#b9ad95',
  wei: '#5b82b8',
  weiDark: '#223a57',
  shu: '#c9533c',
  shuDark: '#6e2a20',
  wu: '#3e9a86',
  wuDark: '#1b4a41',
  qun: '#b08a52',
  qunDark: '#5a4227',
  steel: '#5f7382',
  steelDark: '#2b3740',
  silver: '#cfd8de',
  iron: '#3f4b54',
  ironDark: '#1d252b',
  wood: '#5a3a28',
  woodDark: '#33201a',
  skin: '#e2b48c',
  skinShade: '#9a6444',
  purple: '#5a3c63',
  white: '#f4eee2',
  black: '#110c0a',
} as const;

/** 颜色混合：t=0 取 a，t=1 取 b */
export function mix(a: string, b: string, t: number): string {
  const pa = parseHex(a);
  const pb = parseHex(b);
  const r = Math.round(pa[0] + (pb[0] - pa[0]) * t);
  const g = Math.round(pa[1] + (pb[1] - pa[1]) * t);
  const bl = Math.round(pa[2] + (pb[2] - pa[2]) * t);
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

export function lighten(c: string, t: number): string {
  return mix(c, '#fff4dc', t);
}

export function darken(c: string, t: number): string {
  return mix(c, '#0b0d0b', t);
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((ch) => ch + ch).join('') : h;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function toHex(n: number): string {
  return Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
}

export interface FactionTheme {
  /** 背景上部主色 */
  base: string;
  /** 背景中段 */
  mid: string;
  /** 背景下部深色 */
  deep: string;
  /** 背景光晕 / 亮点 */
  glow: string;
  /** 细线 / 高光 */
  light: string;
  /** 势力代表色 */
  color: string;
  /** 势力深色 */
  dark: string;
}

export const FACTION_THEME: Record<Faction, FactionTheme> = {
  wei: {
    base: '#23415f',
    mid: '#132738',
    deep: '#08111a',
    glow: '#7fa6d8',
    light: '#a9c6e8',
    color: '#5b82b8',
    dark: '#223a57',
  },
  shu: {
    base: '#54221a',
    mid: '#30150f',
    deep: '#170b09',
    glow: '#e66a4d',
    light: '#efb199',
    color: '#c9533c',
    dark: '#6e2a20',
  },
  wu: {
    base: '#154840',
    mid: '#0e2e29',
    deep: '#071713',
    glow: '#4fc0a6',
    light: '#9fdbc9',
    color: '#3e9a86',
    dark: '#1b4a41',
  },
  qun: {
    base: '#4b351c',
    mid: '#2e2011',
    deep: '#180f08',
    glow: '#dba75e',
    light: '#eccb96',
    color: '#b08a52',
    dark: '#5a4227',
  },
};

export const FACTION_ORDER: Faction[] = ['wei', 'shu', 'wu', 'qun'];

export const FACTION_LABEL: Record<Faction, string> = {
  wei: '魏',
  shu: '蜀',
  wu: '吴',
  qun: '群',
};

/** 中文衬线字体栈：用于水印大字与极少量的符纸纹样 */
export const CJK_SERIF =
  "'Songti SC', 'STSong', 'Noto Serif CJK SC', 'Source Han Serif SC', 'SimSun', serif";
export const CJK_KAI =
  "'Kaiti SC', 'STKaiti', 'KaiTi', 'Songti SC', 'Noto Serif CJK SC', serif";

/** 将 useId() 的结果清洗为可安全用于 SVG id 的片段 */
export function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
}
