import { useId } from 'react';
import type { ReactElement } from 'react';
import { LOCATION_MAP } from '../game/locations';
import { P, sanitizeId } from './theme';
import { LOC_PALETTES } from './locationCommon';
import type { LocPalette } from './locationCommon';
import { SceneGuandu, SceneChibi, SceneHulao, SceneChangban, SceneWuzhang, SceneJingzhou } from './locationScenesA';
import type { SceneProps } from './locationScenesA';
import { SceneXuchang, SceneJianye, SceneYiling, SceneJieting, SceneHanzhong, SceneHefei, SceneFallback } from './locationScenesB';

const SCENES: Record<string, (p: SceneProps) => ReactElement> = {
  guandu: SceneGuandu,
  chibi: SceneChibi,
  hulao: SceneHulao,
  changban: SceneChangban,
  wuzhang: SceneWuzhang,
  jingzhou: SceneJingzhou,
  xuchang: SceneXuchang,
  jianye: SceneJianye,
  yiling: SceneYiling,
  jieting: SceneJieting,
  hanzhong: SceneHanzhong,
  hefei: SceneHefei,
};

function SceneDefs({ id, pal }: { id: (s: string) => string; pal: LocPalette }) {
  return (
    <defs>
      <linearGradient id={id('sky')} x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0" stopColor={pal.skyA} />
        <stop offset="0.62" stopColor={pal.skyB} />
        <stop offset="1" stopColor={pal.skyB} />
      </linearGradient>
      <radialGradient id={id('glow')} cx="0.62" cy="0.36" r="0.72">
        <stop offset="0" stopColor={pal.glow} stopOpacity={0.6} />
        <stop offset="0.48" stopColor={pal.glow} stopOpacity={0.22} />
        <stop offset="1" stopColor={pal.glow} stopOpacity={0} />
      </radialGradient>
      <linearGradient id={id('water')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={pal.waterA} />
        <stop offset="1" stopColor={pal.waterB} />
      </linearGradient>
      <linearGradient id={id('gold')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={P.goldLight} />
        <stop offset="0.5" stopColor={P.gold} />
        <stop offset="1" stopColor={P.goldDark} />
      </linearGradient>
      <linearGradient id={id('fire')} x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" stopColor="#f6cc7a" />
        <stop offset="0.35" stopColor="#e2613a" />
        <stop offset="0.75" stopColor={P.cinnabar} />
        <stop offset="1" stopColor={P.cinnabarDark} />
      </linearGradient>
      <radialGradient id={id('vignette')} cx="0.5" cy="0.46" r="0.78">
        <stop offset="0" stopColor={P.ink} stopOpacity={0} />
        <stop offset="0.62" stopColor={P.ink} stopOpacity={0} />
        <stop offset="0.88" stopColor={P.ink} stopOpacity={0.3} />
        <stop offset="1" stopColor={P.ink} stopOpacity={0.74} />
      </radialGradient>
      <pattern id={id('grain')} width={7} height={7} patternUnits="userSpaceOnUse">
        <circle cx={1.4} cy={1.6} r={0.65} fill="#f3e8d2" opacity={0.4} />
        <circle cx={4.8} cy={4.4} r={0.6} fill="#000000" opacity={0.36} />
      </pattern>
    </defs>
  );
}

export function LocationArt({ locationId, className }: { locationId: string; className?: string }): ReactElement {
  const rawId = useId();
  const uid = `lo${sanitizeId(rawId)}`;
  const id = (suffix: string) => `${uid}-${suffix}`;
  const pal = LOC_PALETTES[locationId] ?? LOC_PALETTES._fallback;
  const Scene = SCENES[locationId] ?? SceneFallback;
  const def = LOCATION_MAP[locationId];
  const label = def ? `${def.region}·${def.epithet} 地点插画` : `未知地点（${locationId}）插画`;
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 400 160"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={label}
      data-art="location"
      data-location-id={locationId}
      focusable="false"
      style={{ display: 'block' }}
    >
      <SceneDefs id={id} pal={pal} />
      <Scene id={id} pal={pal} />
      <rect width={400} height={160} fill={`url(#${id('grain')})`} opacity={0.55} />
      <rect width={400} height={160} fill={`url(#${id('vignette')})`} />
    </svg>
  );
}

export default LocationArt;
