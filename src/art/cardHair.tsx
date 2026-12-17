import type { ReactElement } from 'react';
import { P, darken, lighten } from './theme';
import type { CardTheme } from './cardTheme';
import { HAIR_CAP, HairCap } from './cardCrowns';

const INK = '#140f0d';

/* ───────────────────────────── 束发（无冠） ───────────────────────────── */

export function Topknot({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <HairCap t={t} />
      {/* 布带尾 */}
      <path d="M 12 -70 C 32 -62 44 -42 46 -18 C 36 -34 24 -50 10 -58 Z" fill={t.hColor} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M 16 -66 C 30 -56 38 -40 42 -26" fill="none" stroke={lighten(t.hColor, 0.3)} strokeWidth={1.5} opacity={0.5} strokeLinecap="round" />
      {/* 发髻 */}
      <ellipse cx={0} cy={-80} rx={15} ry={17} fill={`url(#${t.id('hair')})`} stroke={INK} strokeWidth={2.4} />
      {/* 束带 */}
      <path d="M -15 -71 C -6 -77 6 -77 15 -71 L 14 -61 C 6 -67 -6 -67 -14 -61 Z" fill={`url(#${t.id('headcloth')})`} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M -12 -69 C -5 -73 5 -73 12 -69" fill="none" stroke={t.hAccent} strokeWidth={2} opacity={0.9} />
      {/* 簪 */}
      <line x1={-27} y1={-80} x2={27} y2={-78} stroke={INK} strokeWidth={5.4} strokeLinecap="round" />
      <line x1={-26} y1={-80} x2={26} y2={-78} stroke={t.hAccent} strokeWidth={2.8} strokeLinecap="round" />
      <circle cx={-27} cy={-80} r={3.8} fill={t.hAccent} stroke={INK} strokeWidth={1.5} />
      <circle cx={27} cy={-78} r={3.8} fill={t.hAccent} stroke={INK} strokeWidth={1.5} />
      <path d="M -9 -90 C -4 -94 4 -94 9 -90" fill="none" stroke={lighten(t.hair, 0.36)} strokeWidth={2} opacity={0.5} strokeLinecap="round" />
    </g>
  );
}

/* ───────────────────────────── 抹额头巾 ───────────────────────────── */

export function Headband({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      <HairCap t={t} />
      {/* 发髻 */}
      <ellipse cx={0} cy={-80} rx={13} ry={15} fill={`url(#${t.id('hair')})`} stroke={INK} strokeWidth={2.4} />
      <path d="M -13 -73 C -6 -77 6 -77 13 -73" fill="none" stroke={darken(t.hColor, 0.15)} strokeWidth={4.4} strokeLinecap="round" />
      {/* 布带尾 */}
      <path d="M -34 -40 C -58 -50 -78 -38 -90 -14 C -74 -24 -56 -30 -32 -28 Z" fill={t.hColor} stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
      <path d="M -36 -28 C -54 -12 -62 10 -58 38 C -48 18 -38 0 -26 -14 Z" fill={darken(t.hColor, 0.14)} stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
      <path d="M -56 -38 C -68 -32 -78 -24 -84 -18 M -48 -14 C -54 0 -56 14 -56 24" fill="none" stroke={lighten(t.hColor, 0.3)} strokeWidth={1.5} opacity={0.5} strokeLinecap="round" />
      {/* 额带 */}
      <path d="M -39 -42 C -22 -54 22 -54 39 -42 L 39 -31 C 22 -43 -22 -43 -39 -31 Z" fill={`url(#${t.id('headcloth')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M -37 -40 C -21 -51 21 -51 37 -40" fill="none" stroke={t.hAccent} strokeWidth={2.4} opacity={0.9} strokeLinecap="round" />
      <path d="M -33 -34.5 C -18 -44 18 -44 33 -34.5" fill="none" stroke={lighten(t.hColor, 0.35)} strokeWidth={1.4} opacity={0.5} strokeLinecap="round" />
      {/* 结 */}
      <path d="M -40 -41 C -48 -44 -54 -38 -52 -30 C -46 -32 -40 -34 -34 -34 Z" fill={darken(t.hColor, 0.1)} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={-40} cy={-36} r={4.4} fill={t.hAccent} stroke={INK} strokeWidth={1.5} />
    </g>
  );
}

/* ───────────────────────────── 女子发髻（貂蝉 / 黄月英） ───────────────────────────── */

export function Bun({ t }: { t: CardTheme }): ReactElement {
  const { spec } = t;
  const simple = spec.extras?.includes('simpleBun');
  const hair = `url(#${t.id('hair')})`;
  const hi = lighten(t.hair, 0.4);

  return (
    <g>
      {/* 鬓发 */}
      <path d="M -39 -8 C -45 12 -45 30 -37 46 C -37 26 -35 10 -32 -4 Z" fill={hair} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M 39 -8 C 45 12 45 30 37 46 C 37 26 35 10 32 -4 Z" fill={hair} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <HairCap t={t} />
      {/* 中分线 */}
      <path d="M 0 -66 L 0 -46" fill="none" stroke={darken(t.hair, 0.4)} strokeWidth={1.8} opacity={0.65} strokeLinecap="round" />

      {simple ? (
        <g>
          {/* 利落单髻 */}
          <ellipse cx={0} cy={-84} rx={16} ry={18} fill={hair} stroke={INK} strokeWidth={2.4} />
          <path d="M -16 -78 C -6 -85 6 -85 16 -78" fill="none" stroke={P.jade} strokeWidth={4.4} strokeLinecap="round" />
          <path d="M -16 -78 C -6 -85 6 -85 16 -78" fill="none" stroke={t.hAccent} strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
          {/* 木簪与机关环 */}
          <line x1={-30} y1={-82} x2={32} y2={-92} stroke={INK} strokeWidth={6.4} strokeLinecap="round" />
          <line x1={-29} y1={-82} x2={31} y2={-92} stroke={t.hAccent} strokeWidth={3.4} strokeLinecap="round" />
          <g transform="translate(30 -91)">
            <circle r={9} fill={t.plume} stroke={INK} strokeWidth={2.2} />
            <circle r={5} fill="none" stroke={P.goldLight} strokeWidth={1.8} />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line key={deg} transform={`rotate(${deg})`} x1={0} y1={-9} x2={0} y2={-13} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
            ))}
          </g>
          <circle cx={-30} cy={-82} r={4} fill={t.hAccent} stroke={INK} strokeWidth={1.6} />
          <path d="M 28 -80 C 38 -70 42 -56 40 -42" fill="none" stroke={t.hAccent} strokeWidth={2} strokeLinecap="round" />
          <circle cx={40} cy={-39} r={3.4} fill={t.plume} stroke={INK} strokeWidth={1.3} />
          {/* 细金冠带 */}
          <path d="M -35 -34 C -19 -43 19 -43 35 -34" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M -35 -34 C -19 -43 19 -43 35 -34" fill="none" stroke={t.hAccent} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M 0 -39 L 5 -34 L 0 -29 L -5 -34 Z" fill={t.plume} stroke={INK} strokeWidth={1.3} />
        </g>
      ) : (
        <g>
          {/* 双环髻 */}
          <ellipse cx={-32} cy={-56} rx={18} ry={13} transform="rotate(-24 -32 -56)" fill={hair} stroke={INK} strokeWidth={2.3} />
          <ellipse cx={32} cy={-56} rx={18} ry={13} transform="rotate(24 32 -56)" fill={hair} stroke={INK} strokeWidth={2.3} />
          <path d="M -42 -62 C -36 -66 -28 -66 -22 -62 M 42 -62 C 36 -66 28 -66 22 -62" fill="none" stroke={hi} strokeWidth={1.8} opacity={0.45} strokeLinecap="round" />
          {/* 顶髻 */}
          <ellipse cx={0} cy={-86} rx={21} ry={18} fill={hair} stroke={INK} strokeWidth={2.4} />
          <path d="M -12 -96 C -4 -102 6 -102 12 -97" fill="none" stroke={hi} strokeWidth={2.2} opacity={0.5} strokeLinecap="round" />
          <path d="M -21 -78 C -8 -86 8 -86 21 -78" fill="none" stroke={t.hAccent} strokeWidth={3.6} strokeLinecap="round" />
          <path d="M -21 -78 C -8 -86 8 -86 21 -78" fill="none" stroke={P.cinnabar} strokeWidth={1.8} opacity={0.9} strokeLinecap="round" transform="translate(0 3)" />
          {/* 金步摇 */}
          <line x1={-40} y1={-88} x2={36} y2={-73} stroke={INK} strokeWidth={6.4} strokeLinecap="round" />
          <line x1={-39} y1={-88} x2={35} y2={-73} stroke={t.hAccent} strokeWidth={3.4} strokeLinecap="round" />
          <circle cx={-40} cy={-88} r={4.2} fill={t.hAccent} stroke={INK} strokeWidth={1.6} />
          {/* 凤钗 */}
          <g transform="translate(35 -72)">
            <path d="M -6 -6 C 0 -16 12 -16 16 -8 C 10 -8 6 -4 4 2 C 2 -4 -2 -6 -6 -6 Z" fill={t.hAccent} stroke={INK} strokeWidth={1.7} strokeLinejoin="round" />
            <circle cx={2} cy={-2} r={4.6} fill={t.hAccent} stroke={INK} strokeWidth={1.7} />
            <circle cx={2} cy={-2} r={1.8} fill={P.cinnabar} />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path d={`M ${2 + i * 2} 4 C ${6 + i * 8} 16 ${8 + i * 10} 28 ${6 + i * 8} 40`} fill="none" stroke={t.hAccent} strokeWidth={1.8} />
                <circle cx={6 + i * 8} cy={22 + i * 2} r={3} fill={i === 1 ? t.plume : P.ivory} stroke={INK} strokeWidth={1} />
                <circle cx={6 + i * 8} cy={38 + i * 2} r={3} fill={i === 0 ? P.ivory : t.plume} stroke={INK} strokeWidth={1} />
              </g>
            ))}
          </g>
          {/* 鬓边花 */}
          <g transform="translate(-31 -60)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse key={deg} transform={`rotate(${deg})`} cx={0} cy={-8} rx={5} ry={7} fill={t.plume} stroke={INK} strokeWidth={1.4} />
            ))}
            <circle r={4} fill={t.hAccent} stroke={INK} strokeWidth={1.4} />
          </g>
          {/* 额饰 */}
          <path d="M -35 -34 C -19 -43 19 -43 35 -34" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M -35 -34 C -19 -43 19 -43 35 -34" fill="none" stroke={t.hAccent} strokeWidth={3.4} strokeLinecap="round" />
          <circle cx={0} cy={-39} r={4.2} fill={t.plume} stroke={INK} strokeWidth={1.5} />
          <path d="M -20 -72 C -40 -78 -54 -66 -58 -48 C -48 -60 -34 -66 -18 -64 Z" fill={hair} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
}

/* ───────────────────────────── 高马尾（孙尚香） ───────────────────────────── */

export function Ponytail({ t }: { t: CardTheme }): ReactElement {
  const hair = `url(#${t.id('hair')})`;
  return (
    <g>
      {/* 高马尾 */}
      <path d="M 8 -64 C 20 -94 50 -112 80 -108 C 98 -104 108 -88 110 -60 C 98 -84 84 -92 66 -88 C 46 -84 26 -74 12 -56 Z" fill={hair} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M 18 -74 C 32 -92 54 -102 78 -100" fill="none" stroke={lighten(t.hair, 0.4)} strokeWidth={2.4} opacity={0.5} strokeLinecap="round" />
      <path d="M 30 -76 C 44 -84 60 -86 76 -82" fill="none" stroke={lighten(t.hair, 0.3)} strokeWidth={1.8} opacity={0.4} strokeLinecap="round" />
      <path d="M 86 -96 C 100 -92 106 -80 104 -64" fill="none" stroke={darken(t.hair, 0.3)} strokeWidth={2} opacity={0.5} strokeLinecap="round" />
      {/* 鬓发 */}
      <path d="M -39 -8 C -45 12 -44 28 -36 42 C -37 24 -35 10 -32 -2 Z" fill={hair} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M 39 -8 C 45 12 44 28 36 42 C 37 24 35 10 32 -2 Z" fill={hair} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <HairCap t={t} />
      {/* 束发红巾 */}
      <ellipse cx={15} cy={-67} rx={11} ry={8} transform="rotate(24 15 -67)" fill={t.plume} stroke={INK} strokeWidth={2.2} />
      <path d="M 20 -70 C 40 -78 56 -72 68 -58 C 54 -62 38 -62 22 -60 Z" fill={t.plume} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <path d="M 22 -62 C 36 -56 48 -44 52 -30 C 42 -42 30 -52 18 -56 Z" fill={darken(t.plume, 0.15)} stroke={INK} strokeWidth={1.9} strokeLinejoin="round" />
      <circle cx={15} cy={-67} r={4} fill={t.hAccent} stroke={INK} strokeWidth={1.4} />
      {/* 抹额 */}
      <path d="M -37 -34 C -20 -45 20 -45 37 -34" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M -37 -34 C -20 -45 20 -45 37 -34" fill="none" stroke={t.hAccent} strokeWidth={4} strokeLinecap="round" />
      <path d="M -35 -37 C -19 -47 19 -47 35 -37" fill="none" stroke={t.trimLight} strokeWidth={1.3} opacity={0.7} strokeLinecap="round" />
      {/* 凤形额饰 */}
      <g transform="translate(0 -36)">
        <path d="M -13 1 C -8 -8 -3 -8 0 -2 C 3 -8 8 -8 13 1 C 7 -1 3 0 0 4 C -3 0 -7 -1 -13 1 Z" fill={t.hAccent} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        <circle cx={0} cy={-2} r={3.6} fill={t.plume} stroke={INK} strokeWidth={1.4} />
        <circle cx={0} cy={-3} r={1.3} fill={P.goldLight} />
      </g>
    </g>
  );
}

/* ───────────────────────────── 白袍兜帽（吕蒙） ───────────────────────────── */

export function Hood({ t }: { t: CardTheme }): ReactElement {
  const cloth = `url(#${t.id('headcloth')})`;
  return (
    <g>
      {/* 兜帽外廓 */}
      <path
        d="M -49 28 C -58 -6 -47 -48 -18 -66 C -4 -75 16 -75 28 -63 C 46 -47 58 -6 49 28 C 43 8 39 -14 34 -28 C 22 -46 -22 -46 -34 -28 C -39 -14 -43 8 -49 28 Z"
        fill={cloth} stroke={INK} strokeWidth={2.6} strokeLinejoin="round"
      />
      {/* 兜帽垂布 */}
      <path d="M -49 24 C -58 36 -60 50 -56 64 L -38 48 Z" fill={darken(t.hColor, 0.14)} stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
      <path d="M 49 24 C 58 36 60 50 56 64 L 38 48 Z" fill={darken(t.hColor, 0.14)} stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
      {/* 帽内发际 */}
      <path d="M -32 -36 C -16 -47 16 -47 32 -36 C 17 -41 -17 -41 -32 -36 Z" fill={`url(#${t.id('hair')})`} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      {/* 褶线 */}
      <path d="M -26 -58 C -10 -70 12 -68 24 -58" fill="none" stroke={lighten(t.hColor, 0.4)} strokeWidth={2.8} opacity={0.7} strokeLinecap="round" />
      <path d="M 28 -62 C 42 -46 48 -24 46 0" fill="none" stroke={darken(t.hColor, 0.25)} strokeWidth={1.9} opacity={0.5} strokeLinecap="round" />
      <path d="M -36 -32 C -42 -14 -45 6 -43 24" fill="none" stroke={darken(t.hColor, 0.25)} strokeWidth={1.9} opacity={0.5} strokeLinecap="round" />
      {/* 金扣 */}
      <circle cx={30} cy={34} r={8} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
      <circle cx={30} cy={34} r={3.4} fill={P.jade} stroke={INK} strokeWidth={1.3} />
    </g>
  );
}

/* ───────────────────────────── 光头黄巾（黄巾力士） ───────────────────────────── */

export function BaldBand({ t }: { t: CardTheme }): ReactElement {
  return (
    <g>
      {/* 光头 */}
      <path
        d="M -39 -12 C -42 -46 -24 -66 0 -66 C 24 -66 42 -46 39 -12 C 37 -26 32 -36 24 -42 C 16 -48 8 -50 0 -50 C -8 -50 -16 -48 -24 -42 C -32 -36 -37 -26 -39 -12 Z"
        fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.5} strokeLinejoin="round"
      />
      <path d="M -22 -54 C -12 -62 10 -62 22 -54" fill="none" stroke={P.ivory} strokeWidth={4.4} opacity={0.28} strokeLinecap="round" />
      <path d="M 10 -60 C 22 -56 32 -46 36 -34" fill="none" stroke={t.skinShade} strokeWidth={2.2} opacity={0.45} strokeLinecap="round" />
      {/* 巾尾 */}
      <path d="M -34 -40 C -58 -50 -78 -38 -90 -14 C -74 -24 -56 -30 -32 -28 Z" fill={t.hColor} stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
      <path d="M -36 -28 C -54 -12 -62 10 -58 38 C -48 18 -38 0 -26 -14 Z" fill={darken(t.hColor, 0.14)} stroke={INK} strokeWidth={2.1} strokeLinejoin="round" />
      {/* 黄巾 */}
      <path d="M -39 -42 C -22 -54 22 -54 39 -42 L 39 -31 C 22 -43 -22 -43 -39 -31 Z" fill={`url(#${t.id('headcloth')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M -37 -40 C -21 -51 21 -51 37 -40" fill="none" stroke={t.hAccent} strokeWidth={2.6} opacity={0.95} strokeLinecap="round" />
      <path d="M -33 -34.5 C -18 -44 18 -44 33 -34.5" fill="none" stroke={lighten(t.hColor, 0.35)} strokeWidth={1.4} opacity={0.5} strokeLinecap="round" />
      {[-22, 0, 22].map((cx) => (
        <circle key={cx} cx={cx} cy={-39.5 + Math.abs(cx) * 0.07} r={3} fill={t.hAccent} stroke={INK} strokeWidth={1.3} />
      ))}
      {/* 结 */}
      <path d="M -40 -41 C -48 -44 -54 -38 -52 -30 C -46 -32 -40 -34 -34 -34 Z" fill={darken(t.hColor, 0.1)} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={-40} cy={-36} r={4.4} fill={t.hAccent} stroke={INK} strokeWidth={1.5} />
    </g>
  );
}
