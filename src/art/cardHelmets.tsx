import type { ReactElement } from 'react';
import { P, darken } from './theme';
import type { CardTheme } from './cardTheme';

const INK = '#140f0d';

export function Helmet({ t }: { t: CardTheme }): ReactElement {
  const h = `url(#${t.id('metal')})`;
  const hDark = darken(t.hColor, 0.28);
  const hDeep = darken(t.hColor, 0.42);
  return (
    <g>
      {/* 护颈 */}
      <path d="M -42 -4 L -58 10 L -54 30 L -34 20 Z" fill={hDeep} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 42 -4 L 58 10 L 54 30 L 34 20 Z" fill={hDeep} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      {/* 盔体 */}
      <path d="M -43 -24 C -47 -54 -28 -80 0 -84 C 28 -80 47 -54 43 -24 C 30 -36 16 -42 0 -44 C -16 -42 -30 -36 -43 -24 Z" fill={h} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M -30 -34 C -34 -54 -20 -72 -2 -77" fill="none" stroke={t.trimLight} strokeWidth={2.4} opacity={0.55} strokeLinecap="round" />
      <path d="M 8 -78 C 24 -74 36 -58 40 -38" fill="none" stroke={P.ink} strokeWidth={2} opacity={0.25} strokeLinecap="round" />
      {/* 眉庇 */}
      <path d="M -43 -26 C -30 -38 -16 -44 0 -46 C 16 -44 30 -38 43 -26" fill="none" stroke={INK} strokeWidth={8.4} strokeLinecap="round" />
      <path d="M -43 -26 C -30 -38 -16 -44 0 -46 C 16 -44 30 -38 43 -26" fill="none" stroke={t.hAccent} strokeWidth={5.2} strokeLinecap="round" />
      <path d="M -41 -29.5 C -29 -41 -16 -46.5 0 -48.2" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.75} strokeLinecap="round" />
      {/* 盔脊 */}
      <path d="M 0 -83 L 0 -46" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M 0 -83 L 0 -46" fill="none" stroke={t.hAccent} strokeWidth={4} strokeLinecap="round" />
      {/* 顶缨 */}
      <path d="M 2 -92 C 12 -108 26 -113 38 -105 C 26 -102 16 -94 10 -84 Z" fill={t.plume} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <path d="M 8 -100 C 16 -104 24 -104 31 -102" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.5} strokeLinecap="round" />
      {/* 盔顶尖与盔饰 */}
      <path d="M -5 -83 L 0 -102 L 5 -83 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={0} cy={-84} r={6} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      <circle cx={0} cy={-42} r={7.5} fill={t.hAccent} stroke={INK} strokeWidth={2} />
      <circle cx={0} cy={-42} r={3.2} fill={t.plume} stroke={INK} strokeWidth={1.2} />
      {/* 护颊 */}
      <path d="M -42 -26 C -54 -18 -58 2 -52 20 C -48 31 -40 38 -31 40 L -29 27 C -36 15 -37 -4 -35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 42 -26 C 54 -18 58 2 52 20 C 48 31 40 38 31 40 L 29 27 C 36 15 37 -4 35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M -44 -14 C -47 -2 -46 12 -42 24 M 44 -14 C 47 -2 46 12 42 24" fill="none" stroke={t.hAccent} strokeWidth={2} opacity={0.85} />
      <circle cx={-44} cy={5} r={2.3} fill={t.hAccent} />
      <circle cx={44} cy={5} r={2.3} fill={t.hAccent} />
      <path d="M -48 30 C -44 32 -40 34 -36 34 M 48 30 C 44 32 40 34 36 34" fill="none" stroke={t.hAccent} strokeWidth={1.5} opacity={0.6} />
    </g>
  );
}

export function HelmetPlume({ t }: { t: CardTheme }): ReactElement {
  const h = `url(#${t.id('metal')})`;
  const hDark = darken(t.hColor, 0.28);
  const plume = t.plume;
  return (
    <g>
      {/* 护颈 */}
      <path d="M -40 -4 L -54 8 L -50 28 L -32 18 Z" fill={hDark} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 40 -4 L 54 8 L 50 28 L 32 18 Z" fill={hDark} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      {/* 盔体 */}
      <path d="M -42 -24 C -46 -54 -27 -78 0 -82 C 27 -78 46 -54 42 -24 C 30 -35 16 -41 0 -43 C -16 -41 -30 -35 -42 -24 Z" fill={h} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M -29 -34 C -33 -54 -20 -70 -2 -75" fill="none" stroke={t.trimLight} strokeWidth={2.4} opacity={0.55} strokeLinecap="round" />
      <path d="M 8 -76 C 23 -72 35 -56 39 -38" fill="none" stroke={P.ink} strokeWidth={2} opacity={0.25} strokeLinecap="round" />
      {/* 眉庇 */}
      <path d="M -42 -26 C -29 -38 -16 -43 0 -45 C 16 -43 29 -38 42 -26" fill="none" stroke={INK} strokeWidth={8.2} strokeLinecap="round" />
      <path d="M -42 -26 C -29 -38 -16 -43 0 -45 C 16 -43 29 -38 42 -26" fill="none" stroke={t.hAccent} strokeWidth={5} strokeLinecap="round" />
      <path d="M -40 -29.5 C -28 -41 -16 -45.5 0 -47.2" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.75} strokeLinecap="round" />
      {/* 盔脊与盔饰 */}
      <path d="M 0 -81 L 0 -45" fill="none" stroke={INK} strokeWidth={6.4} strokeLinecap="round" />
      <path d="M 0 -81 L 0 -45" fill="none" stroke={t.hAccent} strokeWidth={3.6} strokeLinecap="round" />
      <circle cx={0} cy={-43} r={7} fill={t.hAccent} stroke={INK} strokeWidth={2} />
      <circle cx={0} cy={-43} r={3} fill={plume} stroke={INK} strokeWidth={1.2} />
      {/* 大缨 */}
      <g>
        <path d="M -4 -80 C -10 -100 -4 -118 8 -130 C 10 -112 8 -94 4 -80 Z" fill={plume} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <path d="M 0 -80 C 8 -102 24 -116 40 -118 C 30 -104 20 -92 12 -80 Z" fill={plume} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <path d="M 2 -80 C 14 -94 30 -100 44 -96 C 32 -88 20 -82 12 -76 Z" fill={darken(plume, 0.16)} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M 2 -104 C 6 -112 10 -120 9 -126 M 10 -96 C 18 -104 26 -110 34 -113 M 10 -84 C 20 -88 30 -92 38 -94" fill="none" stroke={P.ivory} strokeWidth={1.3} opacity={0.4} strokeLinecap="round" />
      </g>
      <circle cx={0} cy={-82} r={6.5} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      {/* 护颊 */}
      <path d="M -42 -24 C -50 -14 -52 2 -47 16 L -35 25 C -38 10 -38 -6 -35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M 42 -24 C 50 -14 52 2 47 16 L 35 25 C 38 10 38 -6 35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M -44 -14 C -46 -2 -45 8 -42 16 M 44 -14 C 46 -2 45 8 42 16" fill="none" stroke={t.hAccent} strokeWidth={1.8} opacity={0.85} />
    </g>
  );
}

export function HelmWing({ t }: { t: CardTheme }): ReactElement {
  const h = `url(#${t.id('metal')})`;
  const hDark = darken(t.hColor, 0.28);
  const plume = t.plume;
  return (
    <g>
      {/* 护颈 */}
      <path d="M -40 -6 L -56 8 L -52 28 L -32 18 Z" fill={hDark} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 40 -6 L 56 8 L 52 28 L 32 18 Z" fill={hDark} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      {/* 双翼 */}
      <g>
        <path d="M -38 -38 C -52 -54 -72 -56 -86 -40 C -76 -40 -68 -32 -64 -20 C -56 -32 -46 -36 -38 -30 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M -42 -38 C -52 -46 -64 -50 -76 -44 M -48 -36 C -55 -38 -61 -36 -66 -30" fill="none" stroke={darken(t.hAccent, 0.35)} strokeWidth={1.6} opacity={0.7} strokeLinecap="round" />
        <path d="M -44 -42 C -56 -50 -68 -50 -78 -44" fill="none" stroke={t.trimLight} strokeWidth={1.5} opacity={0.7} strokeLinecap="round" />
      </g>
      <g transform="scale(-1 1)">
        <path d="M -38 -38 C -52 -54 -72 -56 -86 -40 C -76 -40 -68 -32 -64 -20 C -56 -32 -46 -36 -38 -30 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M -42 -38 C -52 -46 -64 -50 -76 -44 M -48 -36 C -55 -38 -61 -36 -66 -30" fill="none" stroke={darken(t.hAccent, 0.35)} strokeWidth={1.6} opacity={0.7} strokeLinecap="round" />
        <path d="M -44 -42 C -56 -50 -68 -50 -78 -44" fill="none" stroke={t.trimLight} strokeWidth={1.5} opacity={0.7} strokeLinecap="round" />
      </g>
      {/* 盔体 */}
      <path d="M -42 -24 C -46 -54 -27 -78 0 -82 C 27 -78 46 -54 42 -24 C 30 -35 16 -41 0 -43 C -16 -41 -30 -35 -42 -24 Z" fill={h} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M -29 -34 C -33 -54 -20 -70 -2 -75" fill="none" stroke={t.trimLight} strokeWidth={2.4} opacity={0.55} strokeLinecap="round" />
      {/* 眉庇 */}
      <path d="M -42 -26 C -29 -38 -16 -43 0 -45 C 16 -43 29 -38 42 -26" fill="none" stroke={INK} strokeWidth={8.2} strokeLinecap="round" />
      <path d="M -42 -26 C -29 -38 -16 -43 0 -45 C 16 -43 29 -38 42 -26" fill="none" stroke={t.hAccent} strokeWidth={5} strokeLinecap="round" />
      <path d="M -40 -29.5 C -28 -41 -16 -45.5 0 -47.2" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.75} strokeLinecap="round" />
      <path d="M 0 -81 L 0 -45" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M 0 -81 L 0 -45" fill="none" stroke={t.hAccent} strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={0} cy={-43} r={7} fill={t.hAccent} stroke={INK} strokeWidth={2} />
      <circle cx={0} cy={-43} r={3} fill={plume} stroke={INK} strokeWidth={1.2} />
      <path d="M 2 -88 C 10 -102 22 -108 32 -104 C 22 -100 14 -92 9 -82 Z" fill={plume} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={0} cy={-82} r={6} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      {/* 护颊 */}
      <path d="M -42 -24 C -50 -14 -52 2 -47 16 L -35 25 C -38 10 -38 -6 -35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M 42 -24 C 50 -14 52 2 47 16 L 35 25 C 38 10 38 -6 35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M -44 -14 C -46 -2 -45 8 -42 16 M 44 -14 C 46 -2 45 8 42 16" fill="none" stroke={t.hAccent} strokeWidth={1.8} opacity={0.85} />
    </g>
  );
}

export function HelmCrest({ t }: { t: CardTheme }): ReactElement {
  const h = `url(#${t.id('metal')})`;
  const hDark = darken(t.hColor, 0.28);
  const hDeep = darken(t.hColor, 0.42);
  const plume = t.plume;
  return (
    <g>
      <path d="M -42 -4 L -58 10 L -54 30 L -34 20 Z" fill={hDeep} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 42 -4 L 58 10 L 54 30 L 34 20 Z" fill={hDeep} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      {/* 盔体 */}
      <path d="M -43 -24 C -47 -54 -28 -80 0 -84 C 28 -80 47 -54 43 -24 C 30 -36 16 -42 0 -44 C -16 -42 -30 -36 -43 -24 Z" fill={h} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M -30 -34 C -34 -54 -20 -72 -2 -77" fill="none" stroke={t.trimLight} strokeWidth={2.4} opacity={0.55} strokeLinecap="round" />
      {/* 眉庇 */}
      <path d="M -43 -26 C -30 -38 -16 -44 0 -46 C 16 -44 30 -38 43 -26" fill="none" stroke={INK} strokeWidth={8.4} strokeLinecap="round" />
      <path d="M -43 -26 C -30 -38 -16 -44 0 -46 C 16 -44 30 -38 43 -26" fill="none" stroke={t.hAccent} strokeWidth={5.2} strokeLinecap="round" />
      <path d="M -41 -29.5 C -29 -41 -16 -46.5 0 -48.2" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.75} strokeLinecap="round" />
      {/* 盔脊与额饰 */}
      <path d="M 0 -83 L 0 -46" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M 0 -83 L 0 -46" fill="none" stroke={t.hAccent} strokeWidth={4} strokeLinecap="round" />
      <circle cx={0} cy={-42} r={7.5} fill={t.hAccent} stroke={INK} strokeWidth={2} />
      <circle cx={0} cy={-42} r={3.2} fill={plume} stroke={INK} strokeWidth={1.2} />
      {/* 高冠缨 */}
      <path d="M -4 -70 C -4 -92 6 -108 26 -118 C 22 -104 18 -90 12 -78 C 8 -70 2 -66 -4 -70 Z" fill={plume} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M -2 -76 C 0 -90 8 -100 20 -108" fill="none" stroke={P.ivory} strokeWidth={1.4} opacity={0.4} strokeLinecap="round" />
      <path d="M 22 -108 C 38 -118 54 -114 64 -100 C 50 -102 36 -98 26 -88 C 24 -96 22 -102 22 -108 Z" fill={darken(plume, 0.14)} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <path d="M 30 -96 C 44 -92 56 -82 62 -68 C 50 -76 38 -82 26 -84 Z" fill={darken(plume, 0.14)} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M -6 -70 C -10 -84 -10 -96 -4 -106 C 0 -94 2 -84 4 -72 Z" fill={darken(plume, 0.1)} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={0} cy={-80} r={7} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
      {/* 护颊 */}
      <path d="M -42 -26 C -54 -18 -58 2 -52 20 C -48 31 -40 38 -31 40 L -29 27 C -36 15 -37 -4 -35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 42 -26 C 54 -18 58 2 52 20 C 48 31 40 38 31 40 L 29 27 C 36 15 37 -4 35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M -44 -14 C -47 -2 -46 12 -42 24 M 44 -14 C 47 -2 46 12 42 24" fill="none" stroke={t.hAccent} strokeWidth={2} opacity={0.85} />
      <circle cx={-44} cy={5} r={2.3} fill={t.hAccent} />
      <circle cx={44} cy={5} r={2.3} fill={t.hAccent} />
    </g>
  );
}

export function HelmLion({ t }: { t: CardTheme }): ReactElement {
  const h = `url(#${t.id('metal')})`;
  const hDark = darken(t.hColor, 0.24);
  const hDeep = darken(t.hColor, 0.4);
  const plume = t.plume;
  return (
    <g>
      {/* 护颈 */}
      <path d="M -42 -4 L -58 10 L -54 30 L -34 20 Z" fill={hDeep} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 42 -4 L 58 10 L 54 30 L 34 20 Z" fill={hDeep} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      {/* 金角 */}
      <path d="M -34 -52 C -46 -68 -62 -74 -76 -66 C -62 -66 -52 -58 -44 -42 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M 34 -52 C 46 -68 62 -74 76 -66 C 62 -66 52 -58 44 -42 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d="M -46 -54 C -54 -60 -62 -64 -70 -64 M 46 -54 C 54 -60 62 -64 70 -64" fill="none" stroke={t.trimLight} strokeWidth={1.5} opacity={0.65} strokeLinecap="round" />
      {/* 盔体 */}
      <path d="M -43 -24 C -47 -54 -28 -80 0 -84 C 28 -80 47 -54 43 -24 C 30 -36 16 -42 0 -44 C -16 -42 -30 -36 -43 -24 Z" fill={h} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M -30 -34 C -34 -54 -20 -72 -2 -77" fill="none" stroke={t.trimLight} strokeWidth={2.4} opacity={0.6} strokeLinecap="round" />
      {/* 眉庇 */}
      <path d="M -43 -26 C -30 -38 -16 -44 0 -46 C 16 -44 30 -38 43 -26" fill="none" stroke={INK} strokeWidth={8.4} strokeLinecap="round" />
      <path d="M -43 -26 C -30 -38 -16 -44 0 -46 C 16 -44 30 -38 43 -26" fill="none" stroke={t.hAccent} strokeWidth={5.2} strokeLinecap="round" />
      {/* 狮面额饰 */}
      <g>
        <circle cx={0} cy={-52} r={16} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.4} />
        <path d="M -17 -62 L -24 -74 L -10 -68 Z M 17 -62 L 24 -74 L 10 -68 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M -14 -56 C -10 -62 -4 -62 0 -56 M 14 -56 C 10 -62 4 -62 0 -56" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        <circle cx={-7} cy={-54} r={2.4} fill={INK} />
        <circle cx={7} cy={-54} r={2.4} fill={INK} />
        <path d="M -6 -48 C -3 -45 3 -45 6 -48" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
        <path d="M -5 -44 L -8 -38 L -2 -40 Z M 5 -44 L 8 -38 L 2 -40 Z" fill={P.ivory} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
        <circle cx={0} cy={-32} r={4} fill={P.cinnabar} stroke={INK} strokeWidth={1.4} />
      </g>
      {/* 红缨 */}
      <path d="M -46 -74 C -40 -96 -22 -110 0 -112 C 22 -110 40 -96 46 -74 C 36 -88 22 -96 0 -96 C -22 -96 -36 -88 -46 -74 Z" fill={plume} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M -30 -90 C -22 -102 -10 -108 0 -109 M 30 -90 C 22 -102 10 -108 0 -109" fill="none" stroke={P.ivory} strokeWidth={1.5} opacity={0.4} strokeLinecap="round" />
      <path d="M 0 -110 L 0 -124" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M 0 -110 L 0 -122" stroke={t.hAccent} strokeWidth={3} strokeLinecap="round" />
      <circle cx={0} cy={-118} r={5} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.8} />
      {/* 护颊 */}
      <path d="M -42 -26 C -54 -18 -58 2 -52 20 C -48 31 -40 38 -31 40 L -29 27 C -36 15 -37 -4 -35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M 42 -26 C 54 -18 58 2 52 20 C 48 31 40 38 31 40 L 29 27 C 36 15 37 -4 35 -22 Z" fill={hDark} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M -44 -14 C -47 -2 -46 12 -42 24 M 44 -14 C 47 -2 46 12 42 24" fill="none" stroke={t.hAccent} strokeWidth={2} opacity={0.85} />
      <circle cx={-44} cy={5} r={2.3} fill={t.hAccent} />
      <circle cx={44} cy={5} r={2.3} fill={t.hAccent} />
    </g>
  );
}
