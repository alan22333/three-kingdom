import type { ReactElement } from 'react';
import { P } from './theme';
import type { CardTheme } from './cardTheme';
import type { Attire, PortraitSpec } from './portraits';

const INK = '#140f0d';

function widthFactor(spec: PortraitSpec): number {
  const a: Attire = spec.attire;
  if (a === 'female_armor') return 0.87;
  if (a === 'female_robe') return 0.83;
  if (a === 'scholar' || a === 'robe' || a === 'white_robe') return 0.93;
  if (spec.build === 'huge') return 1.27;
  if (spec.build === 'broad') return 1.14;
  if (spec.build === 'slim') return 0.88;
  return 1;
}

function isArmorLike(a: Attire): boolean {
  return a === 'armor' || a === 'royal' || a === 'female_armor';
}

function Pauldron({ t, royal, scale = 1 }: { t: CardTheme; royal?: boolean; scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <path d="M -28 12 C -30 -10 -16 -28 4 -30 C 20 -30 32 -22 36 -8 L 28 20 C 14 8 -8 10 -22 26 Z" fill={t.accent} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M -22 4 C -20 -12 -6 -23 10 -23 C 21 -23 29 -17 32 -8" fill="none" stroke={t.trim} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M -18 16 C -8 8 8 6 26 12" fill="none" stroke={INK} strokeWidth={1.8} opacity={0.45} />
      <path d="M -20 -4 C -14 -16 -2 -21 10 -21" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.6} />
      <circle cx={-2} cy={-8} r={3.4} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.3} />
      {royal && (
        <>
          <path d="M 34 -8 C 46 -14 54 -8 52 4 C 46 10 38 12 30 12 Z" fill={t.accentDark} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M 32 -20 L 44 -30 L 40 -14 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
          <circle cx={40} cy={0} r={3} fill={t.trim} stroke={INK} strokeWidth={1.2} />
        </>
      )}
    </g>
  );
}

function Sash({ t, y = 74, fill }: { t: CardTheme; y?: number; fill?: string }) {
  return (
    <g>
      <path d={`M -76 ${y} C -40 ${y + 10} 40 ${y + 10} 76 ${y} L 84 ${y + 22} C 42 ${y + 34} -42 ${y + 34} -84 ${y + 22} Z`} fill={fill || t.accent} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d={`M -78 ${y + 6} C -40 ${y + 15} 40 ${y + 15} 78 ${y + 6}`} fill="none" stroke={t.trim} strokeWidth={2.2} opacity={0.9} />
      <path d={`M -82 ${y + 28} C -42 ${y + 40} 42 ${y + 40} 82 ${y + 28}`} fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.5} />
    </g>
  );
}

function Lapels({ t, ivoryInner = true }: { t: CardTheme; ivoryInner?: boolean }) {
  return (
    <g>
      <path d="M -22 -32 L 0 -6 L 22 -32 L 14 -35 L 0 -17 L -14 -35 Z" fill={ivoryInner ? P.ivory : t.costumeDark} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M 36 -24 L 22 -33 L -13 25 L 0 34 Z" fill={t.costumeDark} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 30 -24 L -10 25" fill="none" stroke={t.trim} strokeWidth={1.6} opacity={0.75} />
      <path d="M -36 -24 L -22 -33 L 14 33 L 0 43 Z" fill={lightenLocal(t.costume, 0.14)} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M -28 -24 L 7 31" fill="none" stroke={t.trim} strokeWidth={2.4} opacity={0.9} />
      <path d="M -22 -27 L 3 9" fill="none" stroke={t.trimLight} strokeWidth={1.2} opacity={0.6} />
    </g>
  );
}

function lightenLocal(hex: string, amt: number): string {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const ch = (i: number) => {
    const v = parseInt(f.slice(i * 2, i * 2 + 2), 16);
    return Math.round(v + (255 - v) * amt).toString(16).padStart(2, '0');
  };
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

export function Body({ t }: { t: CardTheme }): ReactElement {
  const { spec } = t;
  const f = widthFactor(spec);
  const attire = spec.attire;
  const armor = isArmorLike(attire);
  const royal = attire === 'royal';
  const female = spec.gender === 'f';
  const neckW = spec.build === 'huge' ? 22 : female ? 12 : 15;

  const torso = 'M -108 104 C -108 54 -92 24 -68 0 C -54 -14 -36 -26 0 -30 C 36 -26 54 -14 68 0 C 92 24 108 54 108 104 Z';

  return (
    <g>
      {/* 颈部 */}
      <path
        d={`M ${150 - neckW} 212 L ${150 + neckW} 212 L ${150 + neckW + 4} 280 L ${150 - neckW - 4} 280 Z`}
        fill={`url(#${t.id('skin')})`}
        stroke={INK}
        strokeWidth={2.4}
      />
      <path
        d={`M ${150 - neckW - 1} 220 C 140 242 160 242 ${150 + neckW + 1} 220 L ${150 + neckW + 3} 238 C 160 252 140 252 ${150 - neckW - 3} 238 Z`}
        fill={t.skinShade}
        opacity={0.5}
      />

      <g transform={`translate(150 300) scale(${f} 1)`}>
        {/* 披风 */}
        {spec.cloak && attire !== 'bare' && (
          <g>
            <path d="M -118 106 C -120 44 -104 4 -80 -18 C -64 -32 -44 -38 -24 -40 L 24 -40 C 44 -38 64 -32 80 -18 C 104 4 120 44 118 106 Z" fill={`url(#${t.id('cloak')})`} stroke={INK} strokeWidth={2.8} />
            <path d="M -103 104 C -103 50 -90 16 -68 -6 M 103 104 C 103 50 90 16 68 -6" fill="none" stroke={t.trim} strokeWidth={2.2} opacity={0.45} />
            <path d="M -96 104 C -96 58 -84 24 -64 2" fill="none" stroke={P.ivory} strokeWidth={1.4} opacity={0.18} />
          </g>
        )}

        {/* 躯干轮廓 */}
        <path d={torso} fill={attire === 'bare' ? `url(#${t.id('skin')})` : `url(#${t.id('costume')})`} stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />

        {/* ═══ 甲胄 / 王袍 ═══ */}
        {armor && (
          <g>
            {royal && (
              <path d="M -68 -4 C -52 -20 -34 -28 0 -32 C 34 -28 52 -20 68 -4 L 60 14 C 44 2 24 -4 0 -6 C -24 -4 -44 2 -60 14 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            )}
            {/* 披膊 */}
            <g transform={`translate(${attire === 'female_armor' ? -56 : -66} ${attire === 'female_armor' ? 10 : 4})`}>
              <Pauldron t={t} royal={royal} scale={attire === 'female_armor' ? 0.72 : 1} />
            </g>
            <g transform={`translate(${attire === 'female_armor' ? 56 : 66} ${attire === 'female_armor' ? 10 : 4}) scale(-1 1)`}>
              <Pauldron t={t} royal={royal} scale={attire === 'female_armor' ? 0.72 : 1} />
            </g>

            {/* 交领 */}
            <Lapels t={t} />

            {/* 胸甲 */}
            <path d="M -34 4 L 34 4 L 46 40 L 26 78 L 0 90 L -26 78 L -46 40 Z" fill={t.costumeDark} stroke={t.trim} strokeWidth={2.8} strokeLinejoin="round" />
            <path d="M -26 12 L 26 12 L 36 40 L 20 68 L 0 78 L -20 68 L -36 40 Z" fill="none" stroke={t.trimLight} strokeWidth={1.4} opacity={0.55} />
            <path d="M 0 16 L 0 84" fill="none" stroke={t.trim} strokeWidth={2} opacity={0.75} />
            <circle cx={-16} cy={38} r={12} fill={t.accentDark} stroke={t.trim} strokeWidth={2.6} />
            <circle cx={16} cy={38} r={12} fill={t.accentDark} stroke={t.trim} strokeWidth={2.6} />
            <circle cx={-16} cy={38} r={5.5} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.2} />
            <circle cx={16} cy={38} r={5.5} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.2} />
            {royal && (
              <>
                <path d="M -30 26 C -14 18 -4 18 0 26 C 4 18 14 18 30 26 L 26 34 C 14 28 6 30 0 38 C -6 30 -14 28 -26 34 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={1.8} />
                <circle cx={0} cy={30} r={5} fill={t.plume} stroke={INK} strokeWidth={1.4} />
              </>
            )}
            {/* 甲片 */}
            {[22, 40, 58].map((y) => (
              <g key={y}>
                <path d={`M -86 ${y} C -72 ${y + 7} -56 ${y + 7} -44 ${y + 2}`} fill="none" stroke={INK} strokeWidth={1.7} opacity={0.45} />
                <path d={`M 86 ${y} C 72 ${y + 7} 56 ${y + 7} 44 ${y + 2}`} fill="none" stroke={INK} strokeWidth={1.7} opacity={0.45} />
                <path d={`M -84 ${y + 4} C -72 ${y + 10} -58 ${y + 10} -48 ${y + 6}`} fill="none" stroke={t.trim} strokeWidth={1.3} opacity={0.45} />
                <path d={`M 84 ${y + 4} C 72 ${y + 10} 58 ${y + 10} 48 ${y + 6}`} fill="none" stroke={t.trim} strokeWidth={1.3} opacity={0.45} />
              </g>
            ))}
            {attire === 'female_armor' && (
              <path d="M -40 62 C -20 72 20 72 40 62" fill="none" stroke={t.trim} strokeWidth={2.4} opacity={0.85} />
            )}
            {/* 腰带 */}
            <Sash t={t} y={78} />
            <circle cx={0} cy={90} r={10} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.2} />
            <circle cx={0} cy={90} r={4.2} fill={t.plume} stroke={INK} strokeWidth={1.4} />
            {spec.extras?.includes('armorScar') && (
              <g stroke={P.ivory} strokeWidth={1.4} opacity={0.32} fill="none">
                <path d="M 38 14 L 54 32 M 44 10 L 60 28 M 66 44 L 80 62" />
              </g>
            )}
          </g>
        )}

        {/* ═══ 长袍 / 儒衫 / 白袍 ═══ */}
        {(attire === 'robe' || attire === 'scholar' || attire === 'white_robe') && (
          <g>
            {/* 云肩 / 披肩 */}
            <path d="M -60 -25 C -54 -4 -36 9 -17 13 C -8 17 0 18 0 18 C 0 18 8 17 17 13 C 36 9 54 -4 60 -25 C 46 -16 29 -12 17 -14 L 0 -2 L -17 -14 C -29 -12 -46 -16 -60 -25 Z" fill={t.accent} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M -52 -18 C -44 0 -30 7 -15 10 M 52 -18 C 44 0 30 7 15 10" fill="none" stroke={t.trim} strokeWidth={1.8} opacity={0.85} />
            <Lapels t={t} />
            {/* 衣褶 */}
            <g fill="none" stroke={INK} strokeWidth={2} opacity={0.36} strokeLinecap="round">
              <path d="M -68 18 C -78 42 -82 68 -76 94" />
              <path d="M 64 22 C 74 46 78 72 72 98" />
              <path d="M -50 42 C -56 58 -58 74 -56 90" />
              <path d="M 46 44 C 52 62 54 78 52 94" />
            </g>
            <g fill="none" stroke={t.trimLight} strokeWidth={2.2} opacity={0.55} strokeLinecap="round">
              <path d="M -96 44 C -78 20 -60 8 -42 0" />
              <path d="M 96 44 C 78 20 60 8 42 0" />
            </g>
            {attire === 'white_robe' && (
              <g fill="none" stroke={t.accent} strokeWidth={2.2} opacity={0.32} strokeLinecap="round">
                <path d="M -60 30 C -28 20 26 38 60 26 M -56 46 C -24 36 24 54 56 44 M -52 62 C -22 52 22 68 52 60" />
              </g>
            )}
            {/* 腰带 */}
            <Sash t={t} y={70} />
            <path d="M 44 82 C 56 88 64 102 64 120 L 52 120 C 52 104 44 92 36 86 Z" fill={t.accent} stroke={INK} strokeWidth={2} />
            <path d="M 52 84 C 68 92 78 104 80 122 L 70 122 C 68 106 58 94 46 88 Z" fill={t.accentDark} stroke={INK} strokeWidth={2} />
            <circle cx={0} cy={82} r={9} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
            <circle cx={0} cy={82} r={3.6} fill={t.plume} stroke={INK} strokeWidth={1.3} />
            {/* 玉佩 */}
            {attire !== 'robe' && (
              <g>
                <path d="M -46 86 C -50 96 -52 104 -52 112" fill="none" stroke={t.trim} strokeWidth={2.2} />
                <circle cx={-52} cy={120} r={7} fill="none" stroke={P.jade} strokeWidth={3.4} />
                <circle cx={-52} cy={120} r={7} fill="none" stroke={P.jadeLight} strokeWidth={1} opacity={0.7} />
                <path d="M -52 128 C -56 138 -54 148 -50 158" fill="none" stroke={t.plume} strokeWidth={3} strokeLinecap="round" />
              </g>
            )}
          </g>
        )}

        {/* ═══ 布衣 ═══ */}
        {attire === 'cloth' && (
          <g>
            <path d="M -30 -30 C -14 -12 14 -12 30 -30 L 34 -18 C 16 -2 -16 -2 -34 -18 Z" fill={t.accent} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M 34 -22 L 20 -32 L -12 24 L 2 34 Z" fill={t.costumeDark} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M -34 -22 L -20 -32 L 14 32 L 0 42 Z" fill={lightenLocal(t.costume, 0.16)} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M -27 -22 L 7 30" fill="none" stroke={t.trim} strokeWidth={2} opacity={0.75} />
            <g fill="none" stroke={INK} strokeWidth={2} opacity={0.36} strokeLinecap="round">
              <path d="M -68 20 C -78 44 -82 70 -74 96" />
              <path d="M 62 24 C 72 48 76 72 70 98" />
              <path d="M -42 46 C -46 62 -46 78 -42 94" />
            </g>
            {/* 补丁 */}
            <path d="M 54 36 L 74 42 L 70 58 L 50 52 Z" fill={t.accentDark} stroke={INK} strokeWidth={1.6} opacity={0.8} />
            <path d="M 56 40 L 70 44 M 55 46 L 71 50" stroke={P.ivory} strokeWidth={1.2} opacity={0.4} />
            {/* 麻绳腰带 */}
            <path d="M -78 76 C -40 86 40 86 78 76 L 82 92 C 42 102 -42 102 -82 92 Z" fill={t.accentDark} stroke={INK} strokeWidth={2.2} />
            <path d="M -76 82 C -38 92 38 92 76 82 M -80 90 C -40 100 40 100 80 90" fill="none" stroke={t.trim} strokeWidth={2} opacity={0.7} />
            <circle cx={-32} cy={88} r={7} fill={t.accent} stroke={INK} strokeWidth={2} />
            <path d="M -34 94 C -38 106 -36 116 -30 126 M -28 94 C -22 104 -18 114 -16 124" fill="none" stroke={t.accent} strokeWidth={4} strokeLinecap="round" />
          </g>
        )}

        {/* ═══ 赤膊力士 ═══ */}
        {attire === 'bare' && (
          <g>
            {/* 斜披皮带 */}
            <path d="M -48 -28 L -30 -34 L 46 58 L 32 78 Z" fill={t.accent} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
            <path d="M -40 -28 L 36 64" fill="none" stroke={t.trim} strokeWidth={2} opacity={0.8} />
            {[-26, -8, 10, 28].map((y, idx) => {
              const x = -44 + (idx + 0.4) * 19;
              return <circle key={y} cx={x} cy={y + 2} r={3.2} fill={t.trim} stroke={INK} strokeWidth={1.2} />;
            })}
            {/* 胸腹肌理 */}
            <g fill="none" stroke={INK} strokeWidth={2.2} opacity={0.36} strokeLinecap="round">
              <path d="M -60 22 C -46 35 -22 37 -6 25" />
              <path d="M 60 22 C 46 35 22 37 6 25" />
              <path d="M 0 26 L 0 76" />
              <path d="M -24 58 C -10 63 10 63 24 58" />
              <path d="M -20 76 C -8 81 8 81 20 76" />
              <path d="M -46 48 C -44 62 -38 74 -26 84" />
              <path d="M 46 48 C 44 62 38 74 26 84" />
            </g>
            <g fill="none" stroke={P.ivory} strokeWidth={2.4} opacity={0.22} strokeLinecap="round">
              <path d="M -52 18 C -40 27 -22 30 -8 22" />
              <path d="M -70 52 C -70 72 -64 88 -52 98" />
            </g>
            {/* 臂环 */}
            <path d="M -100 44 C -94 28 -84 18 -70 12 L -62 28 C -74 34 -84 44 -90 58 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
            <path d="M 100 44 C 94 28 84 18 70 12 L 62 28 C 74 34 84 44 90 58 Z" fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
            <path d="M -92 38 C -84 26 -74 18 -64 14 M 92 38 C 84 26 74 18 64 14" fill="none" stroke={P.goldLight} strokeWidth={1.8} opacity={0.7} />
            {/* 腰带 */}
            <path d="M -82 70 C -42 82 42 82 82 70 L 86 98 C 42 110 -42 110 -86 98 Z" fill={t.accent} stroke={INK} strokeWidth={2.6} />
            <path d="M -82 78 C -42 90 42 90 82 78" fill="none" stroke={t.trim} strokeWidth={2.6} opacity={0.85} />
            <circle cx={0} cy={88} r={12} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2.4} />
            <circle cx={0} cy={88} r={4.6} fill={P.cinnabar} stroke={INK} strokeWidth={1.4} />
          </g>
        )}

        {/* ═══ 女将软甲 ═══ */}
        {attire === 'female_armor' && (
          <g>
            {/* 披风已在上层；颈巾 */}
            <path d="M -30 -27 C -14 -15 14 -15 30 -27 L 36 -10 C 20 0 10 4 0 4 C -10 4 -20 0 -36 -10 Z" fill={t.accent} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M 28 -14 C 48 -8 60 8 64 30 C 52 16 40 6 24 -2 Z" fill={t.accent} stroke={INK} strokeWidth={2} />
            <path d="M -32 -22 C -14 -10 14 -10 32 -22" fill="none" stroke={t.trim} strokeWidth={2.2} opacity={0.85} />
          </g>
        )}

        {/* ═══ 女子襦裙 ═══ */}
        {attire === 'female_robe' && (
          <g>
            <path d="M -52 -24 C -46 -4 -30 8 -14 12 C -6 16 0 17 0 17 C 0 17 6 16 14 12 C 30 8 46 -4 52 -24 C 40 -16 26 -12 15 -14 L 0 -2 L -15 -14 C -26 -12 -40 -16 -52 -24 Z" fill={t.accent} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M -44 -16 C -38 0 -26 6 -13 9 M 44 -16 C 38 0 26 6 13 9" fill="none" stroke={t.trim} strokeWidth={1.8} opacity={0.85} />
            <Lapels t={t} />
            {/* 高腰襦裙 */}
            <path d="M -36 42 C -20 48 20 48 36 42 L 70 104 L -70 104 Z" fill={t.costumeLight} opacity={0.55} />
            <path d="M -64 56 C -38 66 38 66 64 56 L 70 80 C 40 90 -40 90 -70 80 Z" fill={t.accent} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M -64 60 C -38 70 38 70 64 60 M -68 78 C -40 88 40 88 68 78" fill="none" stroke={t.trim} strokeWidth={2.2} opacity={0.9} />
            <circle cx={10} cy={69} r={8} fill={`url(#${t.id('trim')})`} stroke={INK} strokeWidth={2} />
            <circle cx={10} cy={69} r={3.2} fill={t.plume} stroke={INK} strokeWidth={1.3} />
            {/* 飘带 */}
            <path d="M 58 74 C 72 86 78 98 76 114" fill="none" stroke={t.accentLight} strokeWidth={5} strokeLinecap="round" />
            <path d="M -58 74 C -72 86 -78 98 -76 114" fill="none" stroke={t.accentLight} strokeWidth={5} strokeLinecap="round" />
            <path d="M -46 84 C -48 92 -50 100 -50 108 M 0 84 C -2 92 -2 100 -2 108 M 44 84 C 46 92 48 100 48 108" fill="none" stroke={INK} strokeWidth={1.8} opacity={0.32} strokeLinecap="round" />
            <g fill="none" stroke={t.trimLight} strokeWidth={1.8} opacity={0.5} strokeLinecap="round">
              <path d="M -84 42 C -68 20 -52 8 -38 2 M 84 42 C 68 20 52 8 38 2" />
            </g>
          </g>
        )}

        {/* 金色轮廓光 */}
        <path d="M -102 100 C -102 54 -87 23 -65 -1 C -53 -13 -38 -23 -22 -27" fill="none" stroke={t.trimLight} strokeWidth={2.8} strokeLinecap="round" opacity={0.88} />
        <path d="M 98 96 C 99 58 86 28 68 4" fill="none" stroke={t.trim} strokeWidth={1.8} strokeLinecap="round" opacity={0.4} />
      </g>
    </g>
  );
}
