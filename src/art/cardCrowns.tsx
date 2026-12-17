import type { ReactElement } from 'react';
import { P, darken, lighten } from './theme';
import type { CardTheme } from './cardTheme';

const INK = '#140f0d';

export const HAIR_CAP =
  'M -39 -10 C -43 -44 -26 -68 0 -68 C 26 -68 43 -44 39 -10 C 38 -18 37 -30 32 -37 C 24 -44 12 -47 0 -47 C -12 -47 -24 -44 -32 -37 C -37 -30 -38 -18 -39 -10 Z';

export function HairCap({ t }: { t: CardTheme }) {
  return (
    <g>
      <path d={HAIR_CAP} fill={`url(#${t.id('hair')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M -38 -11 L -37 6 L -32 -4 Z" fill={`url(#${t.id('hair')})`} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M 38 -11 L 37 6 L 32 -4 Z" fill={`url(#${t.id('hair')})`} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M -22 -54 C -12 -62 8 -63 22 -56" fill="none" stroke={lighten(t.hair, 0.36)} strokeWidth={2.2} opacity={0.5} strokeLinecap="round" />
    </g>
  );
}

/* ───────────────────────────── 束发金冠 ───────────────────────────── */

export function Guan({ t }: { t: CardTheme }): ReactElement {
  const { spec } = t;
  return (
    <g>
      <HairCap t={t} />
      {/* 发髻 */}
      <ellipse cx={0} cy={-78} rx={15} ry={17} fill={`url(#${t.id('hair')})`} stroke={INK} strokeWidth={2.4} />
      <path d="M -9 -88 C -4 -92 4 -92 9 -88" fill="none" stroke={lighten(t.hair, 0.36)} strokeWidth={2} opacity={0.5} strokeLinecap="round" />
      {/* 发带 */}
      <path d="M -15 -70 C -6 -76 6 -76 15 -70 L 14 -61 C 6 -66 -6 -66 -14 -61 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      {/* 冠体 */}
      <path d="M -17 -68 L -12 -88 L 0 -96 L 12 -88 L 17 -68 C 8 -74 -8 -74 -17 -68 Z" fill={`url(#${t.id('headmetal')})`} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M -9 -84 L 0 -90 L 9 -84" fill="none" stroke={t.trimLight} strokeWidth={1.8} opacity={0.75} strokeLinecap="round" />
      <circle cx={0} cy={-77} r={4.5} fill={t.plume} stroke={INK} strokeWidth={1.5} />
      {/* 簪 */}
      <line x1={-31} y1={-78} x2={31} y2={-78} stroke={INK} strokeWidth={5.6} strokeLinecap="round" />
      <line x1={-30} y1={-78} x2={30} y2={-78} stroke={t.hAccent} strokeWidth={3} strokeLinecap="round" />
      <circle cx={-31} cy={-78} r={4} fill={t.hAccent} stroke={INK} strokeWidth={1.6} />
      <circle cx={31} cy={-78} r={4} fill={t.hAccent} stroke={INK} strokeWidth={1.6} />
      {/* 冠带 */}
      <path d="M 16 -68 C 36 -76 52 -62 60 -40 C 48 -50 34 -56 18 -56 Z" fill={t.plume} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <path d="M 16 -60 C 32 -52 44 -34 46 -12 C 36 -28 24 -44 10 -52 Z" fill={darken(t.plume, 0.15)} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <path d="M -16 -62 C -32 -56 -42 -42 -44 -24 C -34 -36 -24 -48 -12 -54 Z" fill={darken(t.plume, 0.1)} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      {/* 额带 */}
      <path d="M -37 -33 C -20 -44 20 -44 37 -33" fill="none" stroke={INK} strokeWidth={6.6} strokeLinecap="round" />
      <path d="M -37 -33 C -20 -44 20 -44 37 -33" fill="none" stroke={t.hAccent} strokeWidth={3.8} strokeLinecap="round" />
      <circle cx={0} cy={-39} r={4.2} fill={t.plume} stroke={INK} strokeWidth={1.4} />
      {spec.gender === 'f' && null}
    </g>
  );
}

/* ───────────────────────────── 雉鸡翎冠（吕布） ───────────────────────────── */

export function Pheasant({ t }: { t: CardTheme }): ReactElement {
  const plumeGrad = `url(#${t.id('plume')})`;
  const barb = darken(t.plume, 0.38);
  return (
    <g>
      {/* 左侧长翎 */}
      <g>
        <path
          d="M -6 -78 C -28 -112 -66 -140 -104 -134 C -124 -130 -138 -114 -142 -92 C -128 -106 -108 -110 -88 -104 C -58 -96 -28 -82 -2 -72 Z"
          fill={plumeGrad} stroke={INK} strokeWidth={2.4} strokeLinejoin="round"
        />
        <path d="M -12 -80 C -36 -108 -70 -132 -104 -128 C -124 -124 -136 -110 -140 -94" fill="none" stroke={lighten(t.plume, 0.3)} strokeWidth={2} opacity={0.6} strokeLinecap="round" />
        <path d="M -62 -118 L -50 -98 M -80 -124 L -68 -106 M -98 -128 L -86 -112 M -114 -128 L -106 -112 M -128 -120 L -120 -104" fill="none" stroke={barb} strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
        <path d="M -104 -134 C -114 -144 -124 -144 -134 -138 C -124 -136 -116 -130 -110 -122 Z" fill={t.plume} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      </g>
      {/* 右侧长翎 */}
      <g>
        <path
          d="M 6 -78 C 28 -114 68 -144 108 -138 C 128 -134 142 -118 146 -96 C 132 -110 112 -114 92 -108 C 60 -100 28 -84 2 -72 Z"
          fill={plumeGrad} stroke={INK} strokeWidth={2.4} strokeLinejoin="round"
        />
        <path d="M 12 -80 C 36 -110 72 -136 108 -132 C 128 -128 140 -114 144 -98" fill="none" stroke={lighten(t.plume, 0.3)} strokeWidth={2} opacity={0.6} strokeLinecap="round" />
        <path d="M 66 -122 L 54 -102 M 84 -128 L 72 -110 M 102 -132 L 90 -116 M 118 -132 L 110 -116 M 132 -124 L 124 -108" fill="none" stroke={barb} strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
        <path d="M 108 -138 C 118 -148 128 -148 138 -142 C 128 -140 120 -134 114 -126 Z" fill={t.plume} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      </g>
      <HairCap t={t} />
      {/* 发髻 */}
      <ellipse cx={0} cy={-78} rx={15} ry={17} fill={`url(#${t.id('hair')})`} stroke={INK} strokeWidth={2.4} />
      <path d="M -15 -70 C -6 -76 6 -76 15 -70 L 14 -61 C 6 -66 -6 -66 -14 -61 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      {/* 金冠 */}
      <path d="M -20 -68 L -14 -92 L -6 -84 L 0 -104 L 6 -84 L 14 -92 L 20 -68 C 10 -76 -10 -76 -20 -68 Z" fill={`url(#${t.id('headmetal')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M -12 -88 L -6 -82 L 0 -98 L 6 -82 L 12 -88" fill="none" stroke={t.trimLight} strokeWidth={1.7} opacity={0.75} strokeLinecap="round" />
      <circle cx={0} cy={-78} r={5.5} fill={P.cinnabar} stroke={INK} strokeWidth={1.6} />
      <circle cx={0} cy={-78} r={2.2} fill={P.goldLight} opacity={0.8} />
      {/* 簪 */}
      <line x1={-32} y1={-78} x2={32} y2={-78} stroke={INK} strokeWidth={5.6} strokeLinecap="round" />
      <line x1={-31} y1={-78} x2={31} y2={-78} stroke={t.hAccent} strokeWidth={3} strokeLinecap="round" />
      <circle cx={-32} cy={-78} r={4} fill={t.hAccent} stroke={INK} strokeWidth={1.6} />
      <circle cx={32} cy={-78} r={4} fill={t.hAccent} stroke={INK} strokeWidth={1.6} />
      {/* 红缨 */}
      <path d="M -22 -62 C -36 -54 -44 -40 -46 -24 C -34 -36 -22 -48 -10 -54 Z" fill={P.cinnabar} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M 22 -62 C 36 -54 44 -40 46 -24 C 34 -36 22 -48 10 -54 Z" fill={P.cinnabar} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      {/* 额带 */}
      <path d="M -37 -33 C -20 -44 20 -44 37 -33" fill="none" stroke={INK} strokeWidth={6.6} strokeLinecap="round" />
      <path d="M -37 -33 C -20 -44 20 -44 37 -33" fill="none" stroke={t.hAccent} strokeWidth={3.8} strokeLinecap="round" />
      <circle cx={0} cy={-39} r={4.5} fill={P.cinnabar} stroke={INK} strokeWidth={1.4} />
    </g>
  );
}

/* ───────────────────────────── 冕冠（刘备） ───────────────────────────── */

export function Mian({ t }: { t: CardTheme }): ReactElement {
  const beads = [-48, -32, -16, 0, 16, 32, 48];
  const beadColors = [t.hAccent, P.cinnabar, P.ivory, t.hAccent, P.ivory, P.cinnabar, t.hAccent];
  return (
    <g>
      <HairCap t={t} />
      {/* 冠帽 */}
      <path d="M -27 -44 C -29 -64 -15 -79 0 -79 C 15 -79 29 -64 27 -44 Z" fill={darken(t.hColor, 0.55)} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M -26 -57 C -14 -64 14 -64 26 -57" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M -26 -57 C -14 -64 14 -64 26 -57" fill="none" stroke={t.hAccent} strokeWidth={3.4} strokeLinecap="round" />
      {/* 冕板 */}
      <g transform="rotate(-2.5 0 -88)">
        <path d="M -58 -96 L 58 -96 L 62 -82 L -62 -82 Z" fill={`url(#${t.id('headcloth')})`} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M -57 -95 L 57 -95" stroke={t.hAccent} strokeWidth={4.4} strokeLinecap="round" />
        <path d="M -60 -83.5 L 60 -83.5" stroke={t.hAccent} strokeWidth={3} opacity={0.85} strokeLinecap="round" />
        <path d="M -40 -92 L 40 -92" stroke={t.trimLight} strokeWidth={1.4} opacity={0.55} strokeLinecap="round" />
        <circle cx={-30} cy={-88.5} r={3} fill={t.trim} stroke={INK} strokeWidth={1.1} />
        <circle cx={0} cy={-88.5} r={3.4} fill={P.cinnabar} stroke={INK} strokeWidth={1.1} />
        <circle cx={30} cy={-88.5} r={3} fill={t.trim} stroke={INK} strokeWidth={1.1} />
      </g>
      {/* 冕旒 */}
      {beads.map((x, i) => {
        const top = -84;
        const len = Math.abs(x) >= 40 ? 40 : 34 + (i === 3 ? 2 : 0);
        return (
          <g key={x}>
            <line x1={x} y1={top} x2={x} y2={top + len} stroke={t.hAccent} strokeWidth={1.8} opacity={0.8} />
            {[0.36, 0.64, 0.94].map((r, j) => (
              <circle key={j} cx={x} cy={top + len * r} r={3.1} fill={beadColors[(i + j) % beadColors.length]} stroke={INK} strokeWidth={1.1} />
            ))}
            <path d={`M ${x - 3} ${top + len + 3} L ${x + 3} ${top + len + 3} L ${x} ${top + len + 11} Z`} fill={t.plume} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
          </g>
        );
      })}
      {/* 两侧缨带 */}
      <path d="M -56 -80 C -66 -68 -70 -50 -68 -34" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M -56 -80 C -66 -68 -70 -50 -68 -34" fill="none" stroke={t.plume} strokeWidth={4} strokeLinecap="round" />
      <circle cx={-68} cy={-30} r={4.4} fill={t.hAccent} stroke={INK} strokeWidth={1.5} />
      <path d="M 56 -80 C 66 -68 70 -50 68 -34" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M 56 -80 C 66 -68 70 -50 68 -34" fill="none" stroke={t.plume} strokeWidth={4} strokeLinecap="round" />
      <circle cx={68} cy={-30} r={4.4} fill={t.hAccent} stroke={INK} strokeWidth={1.5} />
    </g>
  );
}

/* ───────────────────────────── 王冠（曹操 / 孙权 / 袁绍 / 董卓） ───────────────────────────── */

export function Crown({ t }: { t: CardTheme }): ReactElement {
  const { spec } = t;
  const tall = spec.extras?.includes('tallCrown');
  const topH = tall ? -108 : -94;
  const ribbon = t.plume;
  return (
    <g>
      <HairCap t={t} />
      {/* 垂带 */}
      <g fill="none" strokeLinecap="round">
        <path d="M -34 -42 C -46 -28 -52 -8 -48 12" stroke={INK} strokeWidth={8} />
        <path d="M -34 -42 C -46 -28 -52 -8 -48 12" stroke={ribbon} strokeWidth={4.6} />
        <path d="M 34 -42 C 46 -28 52 -8 48 12" stroke={INK} strokeWidth={8} />
        <path d="M 34 -42 C 46 -28 52 -8 48 12" stroke={ribbon} strokeWidth={4.6} />
        <circle cx={-48} cy={16} r={5.4} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.8} />
        <circle cx={48} cy={16} r={5.4} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.8} />
      </g>
      {/* 冠体 */}
      <path
        d={`M -32 -44 L -28 -72 L -14 -64 L 0 ${topH} L 14 -64 L 28 -72 L 32 -44 C 18 -50 -18 -50 -32 -44 Z`}
        fill={`url(#${t.id('headmetal')})`} stroke={INK} strokeWidth={2.6} strokeLinejoin="round"
      />
      <path
        d={`M -25 -49 L -22 -66 L -12 -60 L 0 ${topH + 10} L 12 -60 L 22 -66 L 25 -49`}
        fill="none" stroke={t.trimLight} strokeWidth={1.9} opacity={0.68} strokeLinejoin="round"
      />
      {/* 冠峰金饰 */}
      <path d="M -34 -72 L -26 -88 L -20 -70 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <path d="M 34 -72 L 26 -88 L 20 -70 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <circle cx={0} cy={topH + 2} r={5.5} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.8} />
      {/* 宝石 */}
      <circle cx={0} cy={topH + 20} r={6.6} fill={ribbon} stroke={INK} strokeWidth={2} />
      <circle cx={-2} cy={topH + 18} r={2} fill={P.ivory} opacity={0.65} />
      <circle cx={-17} cy={-56} r={4} fill={t.trim} stroke={INK} strokeWidth={1.4} />
      <circle cx={17} cy={-56} r={4} fill={t.trim} stroke={INK} strokeWidth={1.4} />
      {/* 金冠箍 */}
      <path d="M -35 -47 C -20 -55 20 -55 35 -47 L 37 -34 C 20 -44 -20 -44 -37 -34 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M -30 -44 C -18 -50 -10 -50 0 -48 C 10 -50 18 -50 30 -44" fill="none" stroke={t.trimLight} strokeWidth={1.6} opacity={0.7} strokeLinecap="round" />
      <circle cx={-24} cy={-40} r={2.6} fill={P.cinnabar} stroke={INK} strokeWidth={1} />
      <circle cx={24} cy={-40} r={2.6} fill={P.cinnabar} stroke={INK} strokeWidth={1} />
      <circle cx={0} cy={-41.5} r={4.4} fill={ribbon} stroke={INK} strokeWidth={1.5} />
    </g>
  );
}

/* ───────────────────────────── 纶巾（诸葛亮 / 周瑜 / 郭嘉 / 荀彧 / 司马懿 / 庞统 / 陆逊 / 华佗 / 糜竺 / 李儒） ───────────────────────────── */

export function Jin({ t }: { t: CardTheme }): ReactElement {
  const cloth = `url(#${t.id('headcloth')})`;
  const light = lighten(t.hColor, 0.16);
  return (
    <g>
      {/* 后垂飘带 */}
      <path d="M -40 -22 C -52 -4 -58 16 -56 40 C -48 24 -42 6 -34 -12 Z" fill={darken(t.hColor, 0.18)} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M 40 -22 C 52 -4 58 16 56 40 C 48 24 42 6 34 -12 Z" fill={t.hColor} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M 43 -14 C 50 2 52 18 52 30" fill="none" stroke={lighten(t.hColor, 0.3)} strokeWidth={1.6} opacity={0.5} strokeLinecap="round" />
      {/* 巾体 */}
      <path
        d="M -44 -8 C -48 -45 -28 -74 0 -77 C 28 -74 48 -45 44 -8 C 42 -18 38 -32 30 -40 C 22 -47 12 -50 0 -50 C -12 -50 -22 -47 -30 -40 C -38 -32 -42 -18 -44 -8 Z"
        fill={cloth} stroke={INK} strokeWidth={2.5} strokeLinejoin="round"
      />
      {/* 折边 */}
      <path d="M -39 -37 C -22 -50 22 -50 39 -37" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M -39 -37 C -22 -50 22 -50 39 -37" fill="none" stroke={light} strokeWidth={10} strokeLinecap="round" />
      <path d="M -37 -42 C -21 -54 21 -54 37 -42" fill="none" stroke={t.hAccent} strokeWidth={1.8} opacity={0.85} strokeLinecap="round" />
      <path d="M -36 -31 C -20 -43 20 -43 36 -31" fill="none" stroke={darken(t.hColor, 0.25)} strokeWidth={1.6} opacity={0.5} strokeLinecap="round" />
      {/* 顶褶 */}
      <path d="M -20 -66 C -8 -76 8 -76 20 -66" fill="none" stroke={lighten(t.hColor, 0.38)} strokeWidth={2.4} opacity={0.55} strokeLinecap="round" />
      {/* 巾结 */}
      <path d="M 40 -24 C 52 -18 58 -8 56 6 C 48 -6 42 -14 34 -18 Z" fill={darken(t.hColor, 0.12)} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      {/* 金簪 */}
      <line x1={-22} y1={-58} x2={24} y2={-64} stroke={INK} strokeWidth={5.6} strokeLinecap="round" />
      <line x1={-21} y1={-58} x2={23} y2={-64} stroke={t.hAccent} strokeWidth={3} strokeLinecap="round" />
      <circle cx={-22} cy={-58} r={3.6} fill={t.hAccent} stroke={INK} strokeWidth={1.5} />
      <circle cx={24} cy={-64} r={3.6} fill={t.hAccent} stroke={INK} strokeWidth={1.5} />
      {/* 额前细带 */}
      <path d="M -34 -30 C -18 -38 18 -38 34 -30" fill="none" stroke={t.hAccent} strokeWidth={2.4} opacity={0.75} strokeLinecap="round" />
    </g>
  );
}

/* ───────────────────────────── 头巾（张角 / 张宝 / 关羽 / 黄巾符兵） ───────────────────────────── */

export function Turban({ t }: { t: CardTheme }): ReactElement {
  const { spec } = t;
  const cloth = `url(#${t.id('headcloth')})`;
  const light = lighten(t.hColor, 0.18);
  return (
    <g>
      {/* 巾尾 */}
      <path d="M 36 -36 C 62 -44 84 -30 96 -4 C 80 -14 58 -20 38 -22 Z" fill={t.hColor} stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
      <path d="M 38 -26 C 60 -14 74 8 74 38 C 62 18 46 2 32 -10 Z" fill={darken(t.hColor, 0.16)} stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
      {spec.glyph === '角' || spec.glyph === '宝' ? (
        <path d="M 70 30 C 82 42 86 58 82 76 C 76 58 66 44 54 34 Z" fill={darken(t.hColor, 0.22)} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      ) : null}
      {/* 巾体 */}
      <path
        d="M -45 -8 C -49 -45 -29 -74 0 -77 C 29 -74 49 -45 45 -8 C 42 -18 38 -32 30 -40 C 22 -47 12 -50 0 -50 C -12 -50 -22 -47 -30 -40 C -38 -32 -42 -18 -45 -8 Z"
        fill={cloth} stroke={INK} strokeWidth={2.5} strokeLinejoin="round"
      />
      {/* 缠带 */}
      <path d="M -40 -38 C -22 -52 22 -52 40 -38" fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
      <path d="M -40 -38 C -22 -52 22 -52 40 -38" fill="none" stroke={light} strokeWidth={11} strokeLinecap="round" />
      <path d="M -38 -40 C -21 -53 21 -53 38 -40" fill="none" stroke={t.hAccent} strokeWidth={2.6} strokeLinecap="round" opacity={0.95} />
      <path d="M -35 -31 C -19 -43 19 -43 35 -31" fill="none" stroke={darken(t.hColor, 0.3)} strokeWidth={1.6} opacity={0.55} strokeLinecap="round" />
      <path d="M -18 -68 C -8 -77 8 -77 18 -68" fill="none" stroke={lighten(t.hColor, 0.38)} strokeWidth={2.4} opacity={0.55} strokeLinecap="round" />
      {/* 巾结 */}
      <path d="M 30 -38 C 44 -42 52 -34 50 -22 C 42 -28 36 -30 28 -28 Z" fill={darken(t.hColor, 0.12)} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={36} cy={-33} r={4} fill={t.hAccent} stroke={INK} strokeWidth={1.4} />
    </g>
  );
}
