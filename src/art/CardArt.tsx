import { useId } from 'react';
import type { ReactElement } from 'react';
import { CARD_MAP } from '../game/cards';
import { P, darken, lighten, mix, sanitizeId } from './theme';
import { buildCardTheme } from './cardTheme';
import type { CardTheme } from './cardTheme';
import { getPortraitSpec } from './portraits';
import type { PortraitSpec } from './portraits';
import { Backdrop } from './cardBackdrop';
import { WeaponBack, WeaponFront, WeaponTop, GripHands } from './cardWeapons';
import { Body } from './cardBody';
import { Head } from './cardHead';

interface StopDef {
  offset: string;
  color: string;
  opacity?: number;
}

function LinGrad({
  id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1,
}: { id: string; stops: StopDef[]; x1?: number | string; y1?: number | string; x2?: number | string; y2?: number | string }) {
  return (
    <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
      {stops.map((s) => (
        <stop key={s.offset} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity ?? 1} />
      ))}
    </linearGradient>
  );
}

function RadGrad({
  id, stops, cx = 0.5, cy = 0.5, r = 0.5,
}: { id: string; stops: StopDef[]; cx?: number | string; cy?: number | string; r?: number | string }) {
  return (
    <radialGradient id={id} cx={cx} cy={cy} r={r}>
      {stops.map((s) => (
        <stop key={s.offset} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity ?? 1} />
      ))}
    </radialGradient>
  );
}

function CardDefs({ t }: { t: CardTheme }) {
  const { uid, spec, fac } = t;
  const id = (s: string) => `${uid}-${s}`;
  return (
    <defs>
      <LinGrad id={id('bg')} x1={0.08} y1={0} x2={0.58} y2={1} stops={[
        { offset: '0', color: fac.base },
        { offset: '0.52', color: fac.mid },
        { offset: '1', color: fac.deep },
      ]} />
      <RadGrad id={id('glow')} cx={0.68} cy={0.24} r={0.64} stops={[
        { offset: '0', color: fac.glow, opacity: 0.52 },
        { offset: '0.55', color: fac.glow, opacity: 0.16 },
        { offset: '1', color: fac.glow, opacity: 0 },
      ]} />
      <LinGrad id={id('sun')} x1={0.2} y1={0} x2={0.75} y2={1} stops={[
        { offset: '0', color: '#ee7c58' },
        { offset: '0.5', color: P.cinnabar },
        { offset: '1', color: '#792619' },
      ]} />
      <RadGrad id={id('moon')} cx={0.4} cy={0.34} r={0.75} stops={[
        { offset: '0', color: '#faf3e2' },
        { offset: '0.55', color: fac.light },
        { offset: '1', color: mix(fac.light, fac.mid, 0.58) },
      ]} />
      <LinGrad id={id('gold')} stops={[
        { offset: '0', color: P.goldLight },
        { offset: '0.48', color: P.gold },
        { offset: '1', color: P.goldDark },
      ]} />
      <LinGrad id={id('flame')} stops={[
        { offset: '0', color: '#f4c672' },
        { offset: '0.4', color: '#d9613b' },
        { offset: '0.76', color: '#b53c28' },
        { offset: '1', color: '#6e2418' },
      ]} />
      <LinGrad id={id('costume')} stops={[
        { offset: '0', color: t.costumeLight },
        { offset: '0.42', color: t.costume },
        { offset: '1', color: t.costumeDark },
      ]} />
      <LinGrad id={id('accent')} stops={[
        { offset: '0', color: t.accentLight },
        { offset: '0.5', color: t.accent },
        { offset: '1', color: t.accentDark },
      ]} />
      <LinGrad id={id('trim')} stops={[
        { offset: '0', color: t.trimLight },
        { offset: '0.42', color: t.trim },
        { offset: '1', color: t.trimDark },
      ]} />
      <LinGrad id={id('cloak')} stops={[
        { offset: '0', color: lighten(t.cloak, 0.16) },
        { offset: '1', color: darken(t.cloak, 0.4) },
      ]} />
      <LinGrad id={id('skin')} x1={0.25} y1={0} x2={0.8} y2={1} stops={[
        { offset: '0', color: t.skinLight },
        { offset: '0.55', color: t.skin },
        { offset: '1', color: t.skinShade },
      ]} />
      <LinGrad id={id('hair')} stops={[
        { offset: '0', color: lighten(t.hair, 0.2) },
        { offset: '0.4', color: t.hair },
        { offset: '1', color: darken(t.hair, 0.32) },
      ]} />
      <LinGrad id={id('beard')} stops={[
        { offset: '0', color: lighten(t.beardColor, 0.2) },
        { offset: '0.45', color: t.beardColor },
        { offset: '1', color: darken(t.beardColor, 0.32) },
      ]} />
      <LinGrad id={id('blade')} x1={0.2} y1={0} x2={0.8} y2={1} stops={[
        { offset: '0', color: lighten(t.blade, 0.55) },
        { offset: '0.45', color: t.blade },
        { offset: '1', color: darken(t.blade, 0.45) },
      ]} />
      <LinGrad id={id('metal')} x1={0.25} y1={0} x2={0.75} y2={1} stops={[
        { offset: '0', color: lighten(t.hColor, 0.3) },
        { offset: '0.45', color: t.hColor },
        { offset: '1', color: darken(t.hColor, 0.45) },
      ]} />
      <LinGrad id={id('headmetal')} x1={0.25} y1={0} x2={0.75} y2={1} stops={[
        { offset: '0', color: lighten(t.hColor, 0.26) },
        { offset: '0.45', color: t.hColor },
        { offset: '1', color: darken(t.hColor, 0.42) },
      ]} />
      <LinGrad id={id('headcloth')} x1={0.25} y1={0} x2={0.75} y2={1} stops={[
        { offset: '0', color: lighten(t.hColor, 0.18) },
        { offset: '0.5', color: t.hColor },
        { offset: '1', color: darken(t.hColor, 0.32) },
      ]} />
      <LinGrad id={id('paper')} x1={0} y1={0} x2={0.6} y2={1} stops={[
        { offset: '0', color: '#f8e292' },
        { offset: '0.5', color: '#e4c064' },
        { offset: '1', color: '#b88e3c' },
      ]} />
      <LinGrad id={id('horse')} x1={0.2} y1={0} x2={0.7} y2={1} stops={[
        { offset: '0', color: '#fcf7eb' },
        { offset: '0.5', color: '#e8e0d0' },
        { offset: '1', color: '#b6ad99' },
      ]} />
      <LinGrad id={id('plume')} stops={[
        { offset: '0', color: lighten(t.plume, 0.28) },
        { offset: '0.5', color: t.plume },
        { offset: '1', color: darken(t.plume, 0.36) },
      ]} />
      <LinGrad id={id('bambooFill')} stops={[
        { offset: '0', color: '#5f8e6f' },
        { offset: '1', color: '#325743' },
      ]} />
      <RadGrad id={id('glowSoft')} stops={[
        { offset: '0', color: '#f6d47c', opacity: 0.78 },
        { offset: '0.45', color: '#e2a94b', opacity: 0.4 },
        { offset: '1', color: '#c8452f', opacity: 0 },
      ]} />
      <RadGrad id={id('vignette')} cx={0.5} cy={0.44} r={0.76} stops={[
        { offset: '0', color: P.ink, opacity: 0 },
        { offset: '0.62', color: P.ink, opacity: 0 },
        { offset: '0.86', color: P.ink, opacity: 0.34 },
        { offset: '1', color: P.ink, opacity: 0.82 },
      ]} />
      <pattern id={id('grain')} width={8} height={8} patternUnits="userSpaceOnUse">
        <circle cx={1.5} cy={1.5} r={0.75} fill="#f3e8d2" opacity={0.45} />
        <circle cx={5.6} cy={5.2} r={0.7} fill="#000000" opacity={0.4} />
        <circle cx={6.8} cy={1.9} r={0.45} fill="#000000" opacity={0.28} />
      </pattern>
      <clipPath id={id('face')}>
        <path d={t.facePath} />
      </clipPath>
    </defs>
  );
}

/** 细碎金屑与余烬：由 defId 派生，纯确定性 */
function Embers({ t }: { t: CardTheme }) {
  const { spec } = t;
  let h = 0;
  for (let i = 0; i < spec.glyph.length; i++) h = (h * 31 + spec.glyph.charCodeAt(i) + spec.glyph.codePointAt(i)!) >>> 0;
  const dots = Array.from({ length: 7 }, (_, i) => {
    const x = 18 + ((h * (i * 37 + 13) + i * 73) % 264);
    const y = 36 + ((h * (i * 53 + 7) + i * 41) % 320);
    const r = 1.2 + ((h >> (i % 8)) & 3) * 0.45;
    return { x, y, r, warm: (i + (h & 1)) % 2 === 0 };
  });
  return (
    <g>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.warm ? P.goldLight : P.cinnabarLight} opacity={0.55} />
      ))}
    </g>
  );
}

export function CardArt({ defId, className }: { defId: string; className?: string }): ReactElement {
  const rawId = useId();
  const uid = `ca${sanitizeId(rawId)}`;
  const { spec, known } = getPortraitSpec(defId);
  const t = buildCardTheme(uid, {
    ...(spec as PortraitSpec),
  });
  const def = CARD_MAP[defId];
  const label = def ? `${def.name}·${def.title}` : known ? '武将卡面' : `未知武将（${defId}）通用卡面`;
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={label}
      data-art="card"
      data-def-id={defId}
      focusable="false"
      style={{ display: 'block' }}
    >
      <CardDefs t={t} />
      <Backdrop t={t} />
      <WeaponBack t={t} />
      <Body t={t} />
      <GripHands t={t} />
      <WeaponFront t={t} />
      <Head t={t} />
      <WeaponTop t={t} />
      <Embers t={t} />
      <rect width={300} height={400} fill={`url(#${t.id('grain')})`} opacity={0.6} />
      <rect width={300} height={400} fill={`url(#${t.id('vignette')})`} />
    </svg>
  );
}

export default CardArt;
