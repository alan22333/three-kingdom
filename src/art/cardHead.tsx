import type { ReactElement } from 'react';
import { P } from './theme';
import type { CardTheme } from './cardTheme';
import { Face } from './cardFace';
import { Helmet, HelmetPlume, HelmWing, HelmCrest, HelmLion } from './cardHelmets';
import { Guan, Pheasant, Mian, Crown, Jin, Turban } from './cardCrowns';
import { Topknot, Headband, Bun, Ponytail, Hood, BaldBand } from './cardHair';

const INK = '#140f0d';

function Ears({ t }: { t: CardTheme }): ReactElement {
  const { spec } = t;
  const big = spec.extras?.includes('bigEars');
  const earring = spec.extras?.includes('earring') || spec.extras?.includes('earrings');
  const double = spec.extras?.includes('earrings');
  const d = big
    ? 'M 33 -8 C 47 -20 62 -11 60 8 C 59 23 50 35 38 35 L 34 20 Z'
    : 'M 34 -2 C 42 -8 49 -1 47 10 C 45 19 40 25 35 23 Z';
  const inner = big
    ? 'M 40 0 C 48 -8 54 -1 52 10 C 50 20 45 27 40 26'
    : 'M 38 3 C 42 1 44 6 42 12 C 40 16 38 18 37 16';
  const side = (flip?: boolean) => (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <path d={d} fill={`url(#${t.id('skin')})`} stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <path d={inner} fill="none" stroke={t.skinShade} strokeWidth={1.7} opacity={0.7} strokeLinecap="round" />
      {earring && (
        <g>
          <circle cx={big ? 45 : 41} cy={30} r={5.2} fill="none" stroke={INK} strokeWidth={4} />
          <circle cx={big ? 45 : 41} cy={30} r={5.2} fill="none" stroke={t.trim} strokeWidth={2.2} />
          {double && (
            <>
              <line x1={big ? 45 : 41} y1={36} x2={big ? 45 : 41} y2={48} stroke={t.trim} strokeWidth={1.8} />
              <circle cx={big ? 45 : 41} cy={40} r={2.8} fill={t.plume} stroke={INK} strokeWidth={1.1} />
              <circle cx={big ? 45 : 41} cy={48} r={3.4} fill={P.ivory} stroke={INK} strokeWidth={1.1} />
            </>
          )}
        </g>
      )}
    </g>
  );
  return (
    <g>
      {side(true)}
      {side(false)}
    </g>
  );
}

function Gear({ t }: { t: CardTheme }): ReactElement {
  switch (t.spec.headgear) {
    case 'helmet':
      return <Helmet t={t} />;
    case 'helmet_plume':
      return <HelmetPlume t={t} />;
    case 'helm_wing':
      return <HelmWing t={t} />;
    case 'helm_crest':
      return <HelmCrest t={t} />;
    case 'helm_lion':
      return <HelmLion t={t} />;
    case 'guan':
      return <Guan t={t} />;
    case 'pheasant':
      return <Pheasant t={t} />;
    case 'mian':
      return <Mian t={t} />;
    case 'crown':
      return <Crown t={t} />;
    case 'jin':
      return <Jin t={t} />;
    case 'turban':
      return <Turban t={t} />;
    case 'topknot':
      return <Topknot t={t} />;
    case 'headband':
      return <Headband t={t} />;
    case 'bun':
      return <Bun t={t} />;
    case 'ponytail':
      return <Ponytail t={t} />;
    case 'hood':
      return <Hood t={t} />;
    case 'bald_band':
      return <BaldBand t={t} />;
    default:
      return <Topknot t={t} />;
  }
}

export function Head({ t }: { t: CardTheme }): ReactElement {
  const { spec } = t;
  return (
    <g transform="translate(150 166)">
      {/* 脑后发 */}
      {spec.headgear !== 'bald_band' && (
        <path
          d="M -42 -12 C -46 -46 -26 -69 0 -69 C 26 -69 46 -46 42 -12 L 45 24 C 41 36 33 42 26 42 L 26 6 C 28 -12 22 -30 0 -30 C -22 -30 -28 -12 -26 6 L -26 42 C -33 42 -41 36 -45 24 Z"
          fill={`url(#${t.id('hair')})`}
          stroke={INK}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      )}
      <Ears t={t} />
      <Face t={t} />
      <Gear t={t} />
    </g>
  );
}
