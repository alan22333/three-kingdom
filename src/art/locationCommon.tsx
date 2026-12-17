import type { ReactElement } from 'react';
import { P } from './theme';

export interface LocPalette {
  skyA: string;
  skyB: string;
  ground: string;
  glow: string;
  accent: string;
  accentDark: string;
  accentLight: string;
  waterA: string;
  waterB: string;
}

export const LOC_PALETTES: Record<string, LocPalette> = {
  guandu: {
    skyA: '#0d1b22', skyB: '#3a2016', ground: '#07100e', glow: '#e08a3e',
    accent: '#b08a52', accentDark: '#5a4227', accentLight: '#e6c48e', waterA: '#1c2a2c', waterB: '#0a1213',
  },
  chibi: {
    skyA: '#22100d', skyB: '#4a180f', ground: '#140b09', glow: '#e2603c',
    accent: '#c8452f', accentDark: '#6e2418', accentLight: '#f0a27e', waterA: '#3a1812', waterB: '#120a08',
  },
  hulao: {
    skyA: '#1a2a33', skyB: '#5a3a22', ground: '#100e0b', glow: '#e2b26a',
    accent: '#b08a52', accentDark: '#4e3a22', accentLight: '#e8c891', waterA: '#28333a', waterB: '#10171b',
  },
  changban: {
    skyA: '#3a1610', skyB: '#5e2417', ground: '#1a0d0a', glow: '#f0a85a',
    accent: '#c9533c', accentDark: '#6e2a20', accentLight: '#f2b08f', waterA: '#4a2a1e', waterB: '#1a0f0c',
  },
  wuzhang: {
    skyA: '#0a1220', skyB: '#1e2c3a', ground: '#070c0c', glow: '#e8cf9a',
    accent: '#c9a25a', accentDark: '#5a4227', accentLight: '#f0dca8', waterA: '#1c2a33', waterB: '#0a1016',
  },
  jingzhou: {
    skyA: '#12262d', skyB: '#4a2a1e', ground: '#0a1211', glow: '#e0a85a',
    accent: '#c9533c', accentDark: '#6e2a20', accentLight: '#efb199', waterA: '#254048', waterB: '#0d1b1c',
  },
  xuchang: {
    skyA: '#132a3e', skyB: '#3d2c1c', ground: '#0a1116', glow: '#e8c27a',
    accent: '#5b82b8', accentDark: '#223a57', accentLight: '#a9c6e8', waterA: '#1b2e3c', waterB: '#0a141c',
  },
  jianye: {
    skyA: '#0e2624', skyB: '#2f3a30', ground: '#07110f', glow: '#9fd8c4',
    accent: '#3e9a86', accentDark: '#1b4a41', accentLight: '#9fdbc9', waterA: '#1d3a3a', waterB: '#091615',
  },
  yiling: {
    skyA: '#2a1a12', skyB: '#5a2c18', ground: '#120e0a', glow: '#e8843e',
    accent: '#c9533c', accentDark: '#5a2a20', accentLight: '#edb09a', waterA: '#3a2a1c', waterB: '#140f0b',
  },
  jieting: {
    skyA: '#222a2c', skyB: '#4a3a2a', ground: '#161310', glow: '#d8c9a4',
    accent: '#b08a52', accentDark: '#4a3c28', accentLight: '#e3cfa6', waterA: '#5a4c32', waterB: '#2e2618',
  },
  hanzhong: {
    skyA: '#17303a', skyB: '#6a4a24', ground: '#12200f', glow: '#f0c06a',
    accent: '#b08a52', accentDark: '#4a3a1e', accentLight: '#f0d79a', waterA: '#2f5a55', waterB: '#102624',
  },
  hefei: {
    skyA: '#171c24', skyB: '#3a2f2a', ground: '#0b0e10', glow: '#d8c27a',
    accent: '#b08a52', accentDark: '#49402f', accentLight: '#e6d0a0', waterA: '#252f33', waterB: '#0d1214',
  },
  _fallback: {
    skyA: '#162522', skyB: '#3a2a1c', ground: '#0a1110', glow: '#d8b070',
    accent: '#b08a52', accentDark: '#5a4227', accentLight: '#e6c48e', waterA: '#20302f', waterB: '#0b1112',
  },
};

export const GOLD = '#e6c58a';
export const INK = '#140f0d';

export function Flag({
  x, top, h = 28, w = 26, fill, gold = GOLD, flip, poleTo = 160, pole = '#2a1c14', rib = P.cinnabar,
}: { x: number; top: number; h?: number; w?: number; fill: string; gold?: string; flip?: boolean; poleTo?: number; pole?: string; rib?: string }) {
  return (
    <g transform={flip ? `translate(${x} 0) scale(-1 1)` : `translate(${x} 0)`}>
      <line x1={0} y1={top - 6} x2={0} y2={poleTo} stroke={pole} strokeWidth={2.6} strokeLinecap="round" />
      <line x1={0} y1={top - 6} x2={0} y2={poleTo} stroke={gold} strokeWidth={0.8} opacity={0.5} />
      <path d={`M 1 ${top} L ${w} ${top + 3} L ${w - 6} ${top + h * 0.46} L ${w} ${top + h} L 1 ${top + h * 0.88} Z`} fill={fill} stroke={`${INK}`} strokeWidth={1.2} strokeLinejoin="round" />
      <path d={`M 2 ${top + 2} L 2 ${top + h * 0.86} L ${w * 0.32} ${top + h * 0.8} L ${w * 0.32} ${top + 5} Z`} fill={gold} opacity={0.55} />
      <path d={`M 1 ${top} L ${w} ${top + 3} L ${w - 6} ${top + h * 0.46} L ${w} ${top + h} L 1 ${top + h * 0.88}`} fill="none" stroke={gold} strokeWidth={1.1} opacity={0.75} />
      <circle cx={w * 0.46} cy={top + h * 0.46} r={h * 0.15} fill="none" stroke={gold} strokeWidth={1.2} opacity={0.8} />
      <path d={`M 1 ${top - 5} L -4 ${top - 13} L 1 ${top - 9} L 6 ${top - 13} Z`} fill={rib} stroke={INK} strokeWidth={0.9} />
    </g>
  );
}

export function Flame({ x, y, s = 1, fire, gold = '#f3c877', opacity = 1 }: { x: number; y: number; s?: number; fire: string; gold?: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <path
        d="M -13 0 C -18 -12 -8 -20 -3 -31 C -2 -22 2 -18 4 -25 C 4 -37 13 -43 17 -54 C 18 -41 26 -36 24 -22 C 23 -12 27 -8 25 0 Z"
        fill={fire}
      />
      <path d="M -5 0 C -7 -10 -1 -16 5 -27 C 8 -17 15 -12 12 -4 C 12 -2 12 0 9 0 Z" fill={gold} opacity={0.7} />
    </g>
  );
}

export function Ship({
  x, y, s = 1, flip, hull = '#140e0b', sail = '#d8b46c', sailEdge = '#3a2418', flag = P.cinnabar, gold = GOLD, fire,
}: { x: number; y: number; s?: number; flip?: boolean; hull?: string; sail?: string; sailEdge?: string; flag?: string; gold?: string; fire?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* 船身 */}
      <path d="M -48 -2 C -42 8 38 10 52 -2 L 44 -9 L -32 -9 Z" fill={hull} stroke={gold} strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M -54 -7 C -47 -4 -44 2 -42 5 M 56 -8 C 51 -4 49 2 46 5" fill="none" stroke={hull} strokeWidth={3.4} strokeLinecap="round" />
      {/* 桨 */}
      <path d="M -26 4 L -38 12 M -10 6 L -18 14 M 12 6 L 8 14 M 28 5 L 28 13" stroke="#2a1c14" strokeWidth={2} strokeLinecap="round" />
      {/* 桅杆 */}
      <line x1={4} y1={-9} x2={4} y2={-62} stroke="#2a1c14" strokeWidth={3} strokeLinecap="round" />
      <path d="M 4 -62 L 22 -57 L 4 -50 Z" fill={flag} stroke={INK} strokeWidth={1} />
      {/* 帆 */}
      <path d="M 6 -56 L 38 -49 L 34 -18 L 6 -15 Z" fill={sail} stroke={sailEdge} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M 6 -46 L 37 -40 M 6 -35 L 36 -30 M 6 -25 L 35 -21 M 16 -55 L 14 -15 M 27 -52 L 25 -17" fill="none" stroke={sailEdge} strokeWidth={1.1} opacity={0.75} />
      {fire && (
        <g>
          <Flame x={20} y={-46} s={0.55} fire={fire} />
          <Flame x={6} y={-30} s={0.4} fire={fire} />
        </g>
      )}
    </g>
  );
}

export function Pine({ x, y, s = 1, fill = '#111d18', hi = '#29423a' }: { x: number; y: number; s?: number; fill?: string; hi?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -16 0 L -8 -22 L -12 -22 L -4 -48 L 0 -40 L 4 -48 L 12 -22 L 8 -22 L 16 0 Z" fill={fill} />
      <path d="M -10 -16 L -4 -38 L 2 -26 L 8 -40 L 12 -18" fill="none" stroke={hi} strokeWidth={1.4} opacity={0.7} />
      <rect x={-2} y={-4} width={4} height={10} fill="#1a120d" />
    </g>
  );
}

export function Roof({
  cx, y, w, h, fill = '#1a1816', ridge = '#c9a25a', up = 6,
}: { cx: number; y: number; w: number; h: number; fill?: string; ridge?: string; up?: number }) {
  // 中式飞檐屋顶：底边略上翘，y 为屋脊顶点高度，屋顶向下展开
  return (
    <g>
      <path
        d={`M ${cx - w / 2} ${y + h} C ${cx - w / 2 + w * 0.1} ${y + h - 4} ${cx - w * 0.28} ${y + h * 0.6} ${cx - w * 0.2} ${y} L ${cx + w * 0.2} ${y} C ${cx + w * 0.28} ${y + h * 0.6} ${cx + w / 2 - w * 0.1} ${y + h - 4} ${cx + w / 2} ${y + h} Z`}
        fill={fill}
        stroke={INK}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <path
        d={`M ${cx - w * 0.22} ${y} L ${cx + w * 0.22} ${y}`}
        stroke={ridge}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <path d={`M ${cx - w / 2} ${y + h} C ${cx - w / 2 - 5} ${y + h - 1} ${cx - w / 2 - 7} ${y + h - 4} ${cx - w / 2 - 8} ${y + h - up} M ${cx + w / 2} ${y + h} C ${cx + w / 2 + 5} ${y + h - 1} ${cx + w / 2 + 7} ${y + h - 4} ${cx + w / 2 + 8} ${y + h - up}`} fill="none" stroke={ridge} strokeWidth={2} strokeLinecap="round" />
      <path d={`M ${cx - w * 0.3} ${y + 2} L ${cx - w * 0.42} ${y + h - 2} M ${cx - w * 0.1} ${y + 2} L ${cx - w * 0.16} ${y + h - 2} M ${cx + w * 0.1} ${y + 2} L ${cx + w * 0.16} ${y + h - 2} M ${cx + w * 0.3} ${y + 2} L ${cx + w * 0.42} ${y + h - 2}`} stroke={ridge} strokeWidth={1} opacity={0.3} fill="none" />
    </g>
  );
}

export function Crenels({ x1, x2, y, w = 7, h = 6, gap = 7, fill, stroke }: { x1: number; x2: number; y: number; w?: number; h?: number; gap?: number; fill: string; stroke?: string }) {
  const items: ReactElement[] = [];
  let x = x1;
  let i = 0;
  while (x + w <= x2) {
    items.push(<rect key={i} x={x} y={y - h} width={w} height={h + 1} fill={fill} stroke={stroke || 'none'} strokeWidth={0.8} />);
    x += w + gap;
    i++;
  }
  return <g>{items}</g>;
}
