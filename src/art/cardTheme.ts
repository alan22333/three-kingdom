import type { FactionTheme } from './theme';
import { FACTION_THEME, P, darken, lighten, mix } from './theme';
import type { FaceShape, PortraitSpec } from './portraits';

export interface CardTheme {
  uid: string;
  spec: PortraitSpec;
  fac: FactionTheme;
  skin: string;
  skinLight: string;
  skinShade: string;
  hair: string;
  browColor: string;
  beardColor: string;
  eyeColor: string;
  costume: string;
  costumeLight: string;
  costumeDark: string;
  accent: string;
  accentLight: string;
  accentDark: string;
  trim: string;
  trimLight: string;
  trimDark: string;
  cloak: string;
  hColor: string;
  hAccent: string;
  plume: string;
  blade: string;
  shaft: string;
  facePath: string;
  /** 生成带卡牌独立前缀的 SVG id */
  id: (suffix: string) => string;
}

export function facePath(face: FaceShape): string {
  switch (face) {
    case 'heroic':
      return 'M 0 -55 C -20 -55 -33 -41 -35 -18 C -36 -2 -36 12 -32 26 C -28 38 -22 48 -12 57 C -6 62 0 64 0 64 C 0 64 6 62 12 57 C 22 48 28 38 32 26 C 36 12 36 -2 35 -18 C 33 -41 20 -55 0 -55 Z';
    case 'angular':
      return 'M 0 -55 C -21 -55 -33 -41 -35 -18 C -36 -4 -37 10 -34 24 L -28 40 C -22 50 -12 58 0 64 C 12 58 22 50 28 40 L 34 24 C 37 10 36 -4 35 -18 C 33 -41 21 -55 0 -55 Z';
    case 'square':
      return 'M 0 -55 C -23 -55 -36 -40 -38 -18 C -39 -2 -39 14 -37 28 L -33 42 C -28 53 -16 60 0 63 C 16 60 28 53 33 42 L 37 28 C 39 14 39 -2 38 -18 C 36 -40 23 -55 0 -55 Z';
    case 'oval':
      return 'M 0 -54 C -19 -54 -31 -38 -32 -16 C -33 -2 -31 14 -27 28 C -23 40 -16 50 -8 58 C -4 62 0 63 0 63 C 0 63 4 62 8 58 C 16 50 23 40 27 28 C 31 14 33 -2 32 -16 C 31 -38 19 -54 0 -54 Z';
    case 'gaunt':
      return 'M 0 -55 C -19 -55 -30 -42 -32 -20 C -33 -6 -31 6 -28 18 C -26 28 -22 40 -14 50 C -8 57 -3 62 0 66 C 3 62 8 57 14 50 C 22 40 26 28 28 18 C 31 6 33 -6 32 -20 C 30 -42 19 -55 0 -55 Z';
    case 'round':
      return 'M 0 -54 C -24 -54 -38 -38 -39 -14 C -40 4 -38 20 -32 34 C -26 46 -14 56 0 58 C 14 56 26 46 32 34 C 38 20 40 4 39 -14 C 38 -38 24 -54 0 -54 Z';
  }
}

export function buildCardTheme(uid: string, spec: PortraitSpec): CardTheme {
  const skin = spec.skin || P.skin;
  const hair = spec.hairColor || P.ink;
  const costume = spec.costume;
  const accent = spec.accent;
  const trim = spec.trim;
  const cloak = spec.cloak || darken(costume, 0.55);
  return {
    uid,
    spec,
    fac: FACTION_THEME[spec.faction],
    skin,
    skinLight: lighten(skin, 0.12),
    skinShade: mix(skin, '#7a4628', 0.52),
    hair,
    browColor: spec.browColor || hair,
    beardColor: spec.beardColor || spec.browColor || hair,
    eyeColor: spec.eyeColor || '#1b1310',
    costume,
    costumeLight: lighten(costume, 0.18),
    costumeDark: darken(costume, 0.42),
    accent,
    accentLight: lighten(accent, 0.2),
    accentDark: darken(accent, 0.4),
    trim,
    trimLight: lighten(trim, 0.38),
    trimDark: darken(trim, 0.32),
    cloak,
    hColor: spec.headgearColor || trim,
    hAccent: spec.headgearAccent || trim,
    plume: spec.plume || P.cinnabar,
    blade: spec.weaponTone || P.silver,
    shaft: '#3a2119',
    facePath: facePath(spec.face),
    id: (suffix: string) => `${uid}-${suffix}`,
  };
}
