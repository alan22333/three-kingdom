import type { ReactElement } from 'react';
import { P } from './theme';
import type { CardTheme } from './cardTheme';
import type { BrowStyle, EyeStyle, MouthStyle } from './portraits';

const INK = '#140f0d';

/* ───────────────────────────── 眉 ───────────────────────────── */

const BROW_D: Record<BrowStyle, string> = {
  sword: 'M -14 3 L -12 -2 L 4 -5 L 16 -10 L 14 -5 L 4 -1 L -12 4 Z',
  thick: 'M -14 3 C -12 -4 6 -8 16 -5 L 15 0 C 6 -3 -5 1 -12 5 Z',
  fierce: 'M -15 5 L -13 -3 C -4 -7 8 -9 18 -13 L 16 -4 C 7 -1 -4 2 -13 6 Z',
  calm: 'M -13 2 C -6 -3 5 -5 13 -4 C 8 0 -3 3 -12 5 Z',
  arched: 'M -13 3 C -7 -5 4 -8 14 -4 C 7 -5 -4 -2 -11 5 Z',
};

function Brow({ side, t }: { side: 1 | -1; t: CardTheme }) {
  const d = BROW_D[t.spec.brow];
  return (
    <g transform={`translate(${side * 17.5} -18) scale(${side} 1)`}>
      <path d={d} fill={t.browColor} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M -8 -1 C 0 -4 8 -5 12 -4" fill="none" stroke={lightenHex(t.browColor, 0.32)} strokeWidth={1.1} opacity={0.45} strokeLinecap="round" />
    </g>
  );
}

/* ───────────────────────────── 眼 ───────────────────────────── */

const EYE_D: Record<EyeStyle, { sclera: string; lid: string; w: number; r: number; lash?: boolean }> = {
  phoenix: {
    sclera: 'M -10 2 C -5 -4 4 -6 12 -5 C 8 -1 4 3 0 4 C -4 5 -8 4 -10 2 Z',
    lid: 'M -12 3 C -5 -5 4 -7 14 -6', w: 3.3, r: 3.1,
  },
  sharp: {
    sclera: 'M -10 3 L 12 -4 C 7 -1 3 4 -1 5 C -5 5 -8 4 -10 3 Z',
    lid: 'M -12 3 L 14 -5', w: 3.5, r: 3.0,
  },
  calm: {
    sclera: 'M -10 0 C -5 -4 4 -4 11 -2 C 7 2 3 4 -1 4 C -5 4 -8 3 -10 0 Z',
    lid: 'M -12 1 C -5 -5 5 -6 13 -3', w: 2.9, r: 3.2,
  },
  fierce: {
    sclera: 'M -11 2 C -4 -4 5 -5 13 -4 C 8 0 4 4 0 5 C -5 5 -9 4 -11 2 Z',
    lid: 'M -12 2 C -4 -5 5 -6 15 -5', w: 3.9, r: 2.9,
  },
  glare: {
    sclera: 'M -11 1 L 12 -2 C 7 1 3 4 -1 4 C -5 4 -9 3 -11 1 Z',
    lid: 'M -12 1 L 14 -3', w: 3.7, r: 2.5,
  },
  round: {
    sclera: 'M -10 0 C -6 -8 6 -8 11 0 C 7 5 2 7 -2 7 C -6 7 -9 4 -10 0 Z',
    lid: 'M -11 0 C -6 -9 6 -9 12 -1', w: 3.2, r: 3.7,
  },
  smile: {
    sclera: 'M -10 0 C -6 -5 6 -6 11 -2 C 8 3 3 6 -1 6 C -5 6 -9 3 -10 0 Z',
    lid: 'M -11 0 C -6 -6 6 -7 12 -2', w: 3.0, r: 3.6, lash: true,
  },
  bright: {
    sclera: 'M -10 -1 C -6 -8 6 -8 11 -1 C 8 4 3 6 -1 6 C -5 6 -9 3 -10 -1 Z',
    lid: 'M -11 -1 C -6 -9 6 -9 12 -2', w: 3.1, r: 3.8, lash: true,
  },
};

function Eye({ side, t }: { side: 1 | -1; t: CardTheme }) {
  const def = EYE_D[t.spec.eyes];
  const female = t.spec.gender === 'f';
  const lash = def.lash || (female && (t.spec.eyes === 'fierce' || t.spec.eyes === 'sharp'));
  return (
    <g transform={`translate(${side * 17.5} -3) scale(${side} 1)`}>
      {/* 眼白 */}
      <path d={def.sclera} fill="#f7efe1" />
      {/* 虹膜与瞳孔 */}
      <circle cx={1.6} cy={1.1} r={def.r} fill={t.eyeColor} />
      <circle cx={1.6} cy={1.1} r={def.r * 0.46} fill="#070504" />
      <circle cx={0.6} cy={0.1} r={1.15} fill="#fff8e8" opacity={0.95} />
      {/* 上眼睑 */}
      <path d={def.lid} fill="none" stroke={INK} strokeWidth={def.w} strokeLinecap="round" />
      {lash && <path d="M 11 -2 L 16 -5.5 M 8 -4.5 L 12 -8" fill="none" stroke={INK} strokeWidth={2.1} strokeLinecap="round" />}
      {/* 下眼睑 */}
      <path d="M -8 6 C -2 7.4 4 6.4 8 4.2" fill="none" stroke={t.skinShade} strokeWidth={1.3} opacity={0.5} strokeLinecap="round" />
    </g>
  );
}

/* ───────────────────────────── 鼻 ───────────────────────────── */

function Nose({ t }: { t: CardTheme }) {
  return (
    <g>
      <path d="M 1 -12 C 3 -2 5 6 6 14 C 5 20 0 23 -5 20" fill="none" stroke={t.skinShade} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -7 19 C -4 23 1 24 5 21" fill="none" stroke={INK} strokeWidth={1.7} strokeLinecap="round" opacity={0.7} />
      <path d="M -1 -7 C 0 0 1 6 2 11" fill="none" stroke={P.ivory} strokeWidth={1.9} opacity={0.32} strokeLinecap="round" />
    </g>
  );
}

/* ───────────────────────────── 口 ───────────────────────────── */

function Mouth({ t }: { t: CardTheme }) {
  const style: MouthStyle = t.spec.mouth;
  const female = t.spec.gender === 'f';

  if (female) {
    const smirk = style === 'smirk';
    return (
      <g>
        <path
          d={smirk
            ? 'M -11 36.5 C -7 32 -2 31 0 33.5 C 3 30.5 8 30.5 12.5 34 C 6 37.5 -5 38.5 -11 36.5 Z'
            : 'M -11 36 C -7 32 -3 31 0 33.5 C 3 31 7 32 11 36 C 5 38 -5 38 -11 36 Z'}
          fill="#b3412f" stroke="#5c1f17" strokeWidth={1.4} strokeLinejoin="round"
        />
        <path d="M -9 37.2 C -5 42.5 5 42.5 9 37.2 C 4 39 -4 39 -9 37.2 Z" fill="#cf5a43" stroke="#5c1f17" strokeWidth={1.2} />
        <path d="M -3 39.6 C -1 40.3 1 40.3 3 39.6" fill="none" stroke={P.ivory} strokeWidth={1.1} opacity={0.55} strokeLinecap="round" />
        <path d="M -13 35.4 C -14 36.4 -13.6 37.6 -12.4 38.2 M 13 35.4 C 14 36.4 13.6 37.6 12.4 38.2" fill="none" stroke={t.skinShade} strokeWidth={1.2} opacity={0.55} strokeLinecap="round" />
      </g>
    );
  }

  switch (style) {
    case 'stern':
      return (
        <g>
          <path d="M -11 39 C -4 36 4 36 11 39" fill="none" stroke={INK} strokeWidth={2.9} strokeLinecap="round" />
          <path d="M -5 43 C -1 44 1 44 5 43" fill="none" stroke={t.skinShade} strokeWidth={1.7} opacity={0.55} strokeLinecap="round" />
        </g>
      );
    case 'smirk':
      return (
        <g>
          <path d="M -10 39 C -2 40.5 5 38 11 33" fill="none" stroke={INK} strokeWidth={2.9} strokeLinecap="round" />
          <path d="M 11 33 L 14.5 30.5" fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" />
          <path d="M -4 43 C 0 43.6 3 42.8 6 41" fill="none" stroke={t.skinShade} strokeWidth={1.6} opacity={0.55} strokeLinecap="round" />
        </g>
      );
    case 'gentle':
      return (
        <g>
          <path d="M -9 37 C -4 41.5 4 41.5 9 37" fill="none" stroke="#3d2119" strokeWidth={2.7} strokeLinecap="round" />
          <path d="M -5 43.5 C -1 44.4 1 44.4 5 43.5" fill="none" stroke={t.skinShade} strokeWidth={1.7} opacity={0.55} strokeLinecap="round" />
        </g>
      );
    case 'grin':
      return (
        <g>
          <path d="M -12 34.5 C -4 42 6 42 13 33.5 C 6 40 0 41 -4 39.5 Z" fill={P.ivory} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M -3 37.2 L -2 40.4 M 3 38 L 3 40.6" stroke={INK} strokeWidth={1.3} opacity={0.55} />
          <path d="M -12 34.5 C -4 42 6 42 13 33.5" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
          <path d="M -13 33.4 L -16 31 M 14 32 L 17 30" fill="none" stroke={t.skinShade} strokeWidth={1.8} opacity={0.6} strokeLinecap="round" />
        </g>
      );
    case 'arrogant':
      return (
        <g>
          <path d="M -11 40 C -4 38 4 36 11 32" fill="none" stroke={INK} strokeWidth={2.9} strokeLinecap="round" />
          <path d="M -11 40 C -13 41.5 -14.5 43.5 -14.5 45.5" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M -4 44 C 0 44 4 42.6 7 40" fill="none" stroke={t.skinShade} strokeWidth={1.6} opacity={0.55} strokeLinecap="round" />
        </g>
      );
    case 'grit':
      return (
        <g>
          <path d="M -10 35 L 10 35 L 9 41.5 L -9 41.5 Z" fill={P.ivory} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M -3.5 35.5 L -3.5 41 M 0 35.5 L 0 41 M 3.5 35.5 L 3.5 41" stroke={INK} strokeWidth={1.3} opacity={0.6} />
          <path d="M -13 34 L -10 37.5 M 13 34 L 10 37.5" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M -6 44.6 C -2 45.6 2 45.6 6 44.6" fill="none" stroke={t.skinShade} strokeWidth={1.7} opacity={0.55} strokeLinecap="round" />
        </g>
      );
    case 'shout':
      return (
        <g>
          <path d="M -13 33 C -6 30 6 30 13 33 C 12 45 6 51 0 51 C -6 51 -12 45 -13 33 Z" fill="#3a1410" stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
          <path d="M -10 33.5 L 10 33.5 L 8 38 L -8 38 Z" fill={P.ivory} stroke={INK} strokeWidth={1.2} />
          <path d="M -5 46 C -2 43 2 43 5 46 C 3 49.5 -3 49.5 -5 46 Z" fill="#a83b2e" />
          <path d="M -15 31.5 L -18 29 M 15 31.5 L 18 29" fill="none" stroke={t.skinShade} strokeWidth={1.8} opacity={0.6} strokeLinecap="round" />
        </g>
      );
    case 'neutral':
    default:
      return (
        <g>
          <path d="M -10 37 C -4 38.5 4 38.5 10 37" fill="none" stroke={INK} strokeWidth={2.7} strokeLinecap="round" />
          <path d="M -5 42 C -1 43 2 43 5 42" fill="none" stroke={t.skinShade} strokeWidth={1.6} opacity={0.55} strokeLinecap="round" />
        </g>
      );
  }
}

/* ───────────────────────────── 髭 ───────────────────────────── */

function Moustache({ t }: { t: CardTheme }) {
  const style = t.spec.moustache ?? 'none';
  if (style === 'none') return null;
  const fill = `url(#${t.id('beard')})`;
  const half = (() => {
    switch (style) {
      case 'thin':
        return <path d="M 0 29 C 7 29 16 31 25 36 C 16 35 8 33 0 33 Z" fill={fill} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />;
      case 'handlebar':
        return (
          <path d="M 0 30 C 8 26 20 25 30 29 C 34 31 37 28 36 24 C 28 19 12 20 0 26 Z" fill={fill} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
        );
      case 'droop':
        return <path d="M 0 30 C 9 29 19 33 26 44 C 19 38 10 34 0 34 Z" fill={fill} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />;
      case 'full':
        return <path d="M 0 28 C 8 25 20 26 29 34 L 23 39 C 15 34 7 34 0 35 Z" fill={fill} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />;
      case 'short':
      default:
        return <path d="M 0 30 C 6 29 13 31 18 35 C 12 33 6 32 0 33 Z" fill={fill} opacity={0.85} stroke={INK} strokeWidth={0.8} />;
    }
  })();
  return (
    <g>
      {half}
      <g transform="scale(-1 1)">{half}</g>
    </g>
  );
}

/* ───────────────────────────── 须 ───────────────────────────── */

function BeardBase({ t }: { t: CardTheme }) {
  const style = t.spec.beard;
  if (style === 'none') return null;
  const fill = `url(#${t.id('beard')})`;
  const hi = lightenHex(t.beardColor, 0.28);

  if (style === 'stubble') {
    return (
      <g>
        <path
          d="M -35 14 C -35 38 -26 54 -10 61 C -4 64 4 64 10 61 C 26 54 35 38 35 14 C 28 34 20 44 12 47 C 6 53 -6 53 -12 47 C -20 44 -28 34 -35 14 Z"
          fill={t.beardColor} opacity={0.3}
        />
        {[[-22, 40], [-10, 49], [4, 52], [18, 42], [-28, 28], [26, 30]].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.2} fill={t.beardColor} opacity={0.4} />
        ))}
      </g>
    );
  }

  if (style === 'goatee') {
    return (
      <g>
        <path d="M -7 45 C -10 58 -6 72 0 86 C 6 72 10 58 7 45 C 4 50 -4 50 -7 45 Z" fill={fill} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M -2 52 C -3 62 -1 72 0 80 M 3 52 C 4 62 3 72 1 80" fill="none" stroke={hi} strokeWidth={1.2} opacity={0.45} strokeLinecap="round" />
      </g>
    );
  }

  if (style === 'goatee_long') {
    return (
      <g>
        <path d="M -12 46 C -17 62 -17 78 -12 94 C -10 80 -9 62 -6 50 Z" fill={fill} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <g transform="scale(-1 1)">
          <path d="M -12 46 C -17 62 -17 78 -12 94 C -10 80 -9 62 -6 50 Z" fill={fill} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        </g>
        <path d="M -8 43 C -12 60 -10 80 -6 96 C -4 112 -2 128 0 142 C 2 128 4 112 6 96 C 10 80 12 60 8 43 C 4 50 -4 50 -8 43 Z" fill={fill} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M -3 52 C -5 68 -3 84 0 100 M 3 52 C 5 68 3 84 1 100" fill="none" stroke={hi} strokeWidth={1.3} opacity={0.4} strokeLinecap="round" />
      </g>
    );
  }

  if (style === 'full') {
    return (
      <g>
        <path
          d="M -36 12 C -40 34 -32 55 -16 65 C -8 71 8 71 16 65 C 32 55 40 34 36 12 C 30 34 24 43 15 45 C 8 49 3 48 0 48 C -3 48 -8 49 -15 45 C -24 43 -30 34 -36 12 Z"
          fill={fill} stroke={INK} strokeWidth={2.3} strokeLinejoin="round"
        />
        <path d="M -26 34 C -22 48 -12 58 0 62 M 26 34 C 22 48 12 58 2 62 M -12 50 C -8 58 -3 64 0 68" fill="none" stroke={hi} strokeWidth={1.5} opacity={0.4} strokeLinecap="round" />
      </g>
    );
  }

  if (style === 'long') {
    return (
      <g>
        <path
          d="M -35 12 C -38 34 -30 52 -16 60 C -22 74 -22 92 -15 108 C -11 124 -6 142 -2 162 C 2 176 5 190 6 202 C 12 184 16 164 18 146 C 24 124 26 104 20 84 C 22 76 22 68 16 60 C 30 52 38 34 35 12 C 29 32 23 42 14 44 C 8 48 3 47 0 47 C -3 47 -8 48 -14 44 C -23 42 -29 32 -35 12 Z"
          fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round"
        />
        <path d="M -12 62 C -17 90 -11 124 0 158 M 8 62 C 13 88 9 120 3 150 M -22 40 C -26 55 -24 68 -18 80" fill="none" stroke={hi} strokeWidth={1.6} opacity={0.45} strokeLinecap="round" />
        <path d="M 0 166 C 2 180 4 190 6 198" fill="none" stroke={hi} strokeWidth={1.4} opacity={0.4} strokeLinecap="round" />
      </g>
    );
  }

  // bristle
  return (
    <g>
      <path
        d="M -36 16 L -52 26 L -40 34 L -56 48 L -38 48 L -46 70 L -28 58 L -30 84 L -14 66 L -10 96 L 0 74 L 8 102 L 16 72 L 30 92 L 28 60 L 48 72 L 38 48 L 54 44 L 40 32 L 50 20 L 36 18 C 28 36 22 44 14 46 C 8 50 2 49 0 49 C -2 49 -8 50 -14 46 C -22 44 -28 36 -36 16 Z"
        fill={fill} stroke={INK} strokeWidth={2.4} strokeLinejoin="round"
      />
      <path d="M -30 38 L -40 52 M -22 44 L -26 68 M -10 48 L -8 78 M 6 48 L 10 82 M 20 44 L 32 64 M 30 36 L 42 44" fill="none" stroke={hi} strokeWidth={1.5} opacity={0.42} strokeLinecap="round" />
    </g>
  );
}

/* ───────────────────────────── 整脸 ───────────────────────────── */

export function Face({ t }: { t: CardTheme }): ReactElement {
  const { spec } = t;
  const female = spec.gender === 'f';
  const age = spec.extras?.includes('age');
  const scar = spec.extras?.includes('scar');
  const huadian = spec.extras?.includes('hairpinDrop');

  return (
    <g>
      {/* 面部底色 */}
      <path d={t.facePath} fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.7} strokeLinejoin="round" />
      {/* 明暗与体积（裁切在脸型内） */}
      <g clipPath={`url(#${t.id('face')})`}>
        <path d="M 4 -62 C 28 -55 42 -34 42 -12 C 42 14 35 37 22 51 C 14 59 4 67 0 72 L 30 86 L 56 -64 Z" fill={t.skinShade} opacity={0.36} />
        <path d="M -48 -60 L 48 -60 L 48 -40 C 22 -48 -22 -48 -48 -40 Z" fill={t.skinShade} opacity={0.3} />
        <path d="M -31 6 C -31 22 -25 36 -15 46 C -23 35 -25 20 -25 6 Z" fill={P.ivory} opacity={0.24} />
        {female && (
          <>
            <ellipse cx={-21} cy={17} rx={10} ry={6} fill="#d86955" opacity={0.22} />
            <ellipse cx={21} cy={17} rx={10} ry={6} fill="#d86955" opacity={0.16} />
          </>
        )}
        {age && (
          <g fill="none" stroke={t.skinShade} strokeLinecap="round" opacity={0.6}>
            <path d="M -19 -30 C -8 -33 8 -33 19 -30" strokeWidth={1.8} />
            <path d="M -12 -25 C -4 -27 4 -27 12 -25" strokeWidth={1.5} opacity={0.7} />
            <path d="M -28 -9 C -25 -6 -25 -2 -28 1 M 28 -9 C 25 -6 25 -2 28 1" strokeWidth={1.3} />
            <path d="M -14 22 C -17 28 -15 34 -11 38 M 14 22 C 17 28 15 34 11 38" strokeWidth={1.6} />
            <path d="M -8 46 C -4 48 4 48 8 46" strokeWidth={1.4} opacity={0.6} />
          </g>
        )}
      </g>

      {/* 须（底层） */}
      <BeardBase t={t} />

      {/* 眉 */}
      <Brow side={-1} t={t} />
      <Brow side={1} t={t} />

      {/* 眼 */}
      <Eye side={-1} t={t} />
      <Eye side={1} t={t} />

      {/* 鼻 */}
      <Nose t={t} />

      {/* 口 */}
      <Mouth t={t} />

      {/* 髭 */}
      <Moustache t={t} />

      {/* 花钿 */}
      {huadian && (
        <g>
          <path d="M 0 -36 C 4 -32 4 -27 0 -23 C -4 -27 -4 -32 0 -36 Z" fill={P.cinnabar} opacity={0.85} />
          <circle cx={-6.5} cy={-29} r={1.9} fill={P.cinnabar} opacity={0.8} />
          <circle cx={6.5} cy={-29} r={1.9} fill={P.cinnabar} opacity={0.8} />
        </g>
      )}

      {/* 刀疤 */}
      {scar && (
        <g fill="none" strokeLinecap="round">
          <path d="M -36 -10 L -24 30" stroke="#8a4332" strokeWidth={3.2} opacity={0.9} />
          <path d="M -36 -10 L -24 30" stroke="#f0b797" strokeWidth={1} opacity={0.5} />
          <path d="M -31 -6 L -38 0 M -28 4 L -35 10 M -25 14 L -32 20" stroke="#8a4332" strokeWidth={2} opacity={0.85} />
        </g>
      )}
    </g>
  );
}

function lightenHex(hex: string, amt: number): string {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const ch = (i: number) => {
    const v = parseInt(f.slice(i * 2, i * 2 + 2), 16);
    return Math.round(v + (255 - v) * amt).toString(16).padStart(2, '0');
  };
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}
