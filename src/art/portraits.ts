import { P } from './theme';
import type { Faction } from './theme';

export type FaceShape = 'heroic' | 'angular' | 'square' | 'oval' | 'gaunt' | 'round';
export type BrowStyle = 'sword' | 'thick' | 'fierce' | 'calm' | 'arched';
export type EyeStyle = 'phoenix' | 'sharp' | 'calm' | 'fierce' | 'glare' | 'round' | 'smile' | 'bright';
export type MouthStyle = 'neutral' | 'stern' | 'smirk' | 'gentle' | 'shout' | 'soft' | 'smile' | 'grin' | 'arrogant' | 'grit';
export type BeardStyle = 'none' | 'stubble' | 'goatee' | 'goatee_long' | 'full' | 'long' | 'bristle';
export type MoustacheStyle = 'none' | 'thin' | 'handlebar' | 'droop' | 'full' | 'short';

export type HeadgearStyle =
  | 'helmet'
  | 'helmet_plume'
  | 'helm_wing'
  | 'helm_crest'
  | 'helm_lion'
  | 'guan'
  | 'pheasant'
  | 'mian'
  | 'crown'
  | 'jin'
  | 'turban'
  | 'topknot'
  | 'headband'
  | 'bun'
  | 'ponytail'
  | 'hood'
  | 'bald_band';

export type Attire =
  | 'armor'
  | 'royal'
  | 'robe'
  | 'scholar'
  | 'cloth'
  | 'white_robe'
  | 'female_armor'
  | 'female_robe'
  | 'bare';

export type Motif =
  | 'sun'
  | 'moon'
  | 'rays'
  | 'mountains'
  | 'flames'
  | 'waves'
  | 'clouds'
  | 'banners'
  | 'wind'
  | 'bamboo'
  | 'feather'
  | 'smoke'
  | 'talisman'
  | 'wall'
  | 'horse';

export type WeaponKind =
  | 'none'
  | 'guandao'
  | 'spear'
  | 'serpent_spear'
  | 'halberd'
  | 'ji'
  | 'twin_halberds'
  | 'axe'
  | 'saber'
  | 'sanjian'
  | 'sword'
  | 'twin_swords'
  | 'bow'
  | 'staff'
  | 'gourd_staff'
  | 'whip'
  | 'mace'
  | 'fan'
  | 'scroll'
  | 'roundfan'
  | 'goblet'
  | 'talisman'
  | 'shield'
  | 'shield_spear'
  | 'woodbird';

export type Build = 'slim' | 'normal' | 'broad' | 'huge';

export interface PortraitSpec {
  faction: Faction;
  /** 背景巨幅水印字 */
  glyph: string;
  gender: 'm' | 'f';
  face: FaceShape;
  skin: string;
  build?: Build;
  brow: BrowStyle;
  eyes: EyeStyle;
  mouth: MouthStyle;
  beard: BeardStyle;
  moustache?: MoustacheStyle;
  hairColor?: string;
  browColor?: string;
  beardColor?: string;
  eyeColor?: string;
  headgear: HeadgearStyle;
  headgearColor: string;
  headgearAccent: string;
  /** 盔缨 / 冠上宝石 / 冠带 */
  plume?: string;
  attire: Attire;
  costume: string;
  accent: string;
  trim: string;
  cloak?: string;
  motif: Motif[];
  weapon: WeaponKind;
  weaponSide?: 'l' | 'r';
  /** 兵刃 / 扇面 / 卷轴 / 盾面主色 */
  weaponTone?: string;
  extras?: string[];
}

/**
 * 50 张武将配置：
 * 魏 11 · 蜀 12 · 吴 10 · 群 12 · 衍生 5
 */
export const PORTRAITS: Record<string, PortraitSpec> = {
  // ═══════════════════════ 魏 ═══════════════════════
  caoren: {
    faction: 'wei', glyph: '仁', gender: 'm', face: 'square', skin: '#d19c72', build: 'broad',
    brow: 'fierce', eyes: 'sharp', mouth: 'stern', beard: 'full', moustache: 'full',
    hairColor: P.ink,
    headgear: 'helmet', headgearColor: '#3f5f85', headgearAccent: P.gold, plume: '#7fa6d8',
    attire: 'armor', costume: '#3d5c80', accent: '#223a57', trim: P.gold, cloak: '#172a3f',
    motif: ['wall', 'clouds'], weapon: 'shield', weaponSide: 'l', weaponTone: '#4f6f95',
    extras: ['age'],
  },
  xuhuang: {
    faction: 'wei', glyph: '徐', gender: 'm', face: 'angular', skin: '#d9a57c',
    brow: 'thick', eyes: 'calm', mouth: 'neutral', beard: 'goatee', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'helm_wing', headgearColor: '#42658f', headgearAccent: P.gold, plume: '#e2c07a',
    attire: 'armor', costume: '#466a94', accent: '#263f5d', trim: P.gold,
    motif: ['rays', 'mountains'], weapon: 'axe', weaponSide: 'r', weaponTone: P.silver,
  },
  zhangliao: {
    faction: 'wei', glyph: '辽', gender: 'm', face: 'heroic', skin: '#e3b68e',
    brow: 'sword', eyes: 'fierce', mouth: 'stern', beard: 'goatee', moustache: 'handlebar',
    hairColor: P.ink,
    headgear: 'helm_crest', headgearColor: '#2f5580', headgearAccent: P.gold, plume: '#c8452f',
    attire: 'armor', costume: '#35608f', accent: '#1f3856', trim: P.gold,
    cloak: '#7d2b20',
    motif: ['sun', 'wind'], weapon: 'saber', weaponSide: 'l', weaponTone: P.silver,
  },
  dianwei: {
    faction: 'wei', glyph: '典', gender: 'm', face: 'square', skin: '#c38f65', build: 'broad',
    brow: 'fierce', eyes: 'glare', mouth: 'grit', beard: 'bristle', moustache: 'full',
    hairColor: P.ink,
    headgear: 'headband', headgearColor: '#5a2a22', headgearAccent: P.gold,
    attire: 'armor', costume: '#3d4954', accent: '#232d35', trim: '#b08a52', cloak: '#1a2228',
    motif: ['flames', 'mountains'], weapon: 'twin_halberds', weaponSide: 'r', weaponTone: '#8d9aa3',
  },
  zhanghe: {
    faction: 'wei', glyph: '郃', gender: 'm', face: 'heroic', skin: '#ecc7a3',
    brow: 'sword', eyes: 'sharp', mouth: 'neutral', beard: 'goatee', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'guan', headgearColor: '#b9c6d2', headgearAccent: P.goldLight, plume: '#5b82b8',
    attire: 'armor', costume: '#4b78a8', accent: '#2a4563', trim: P.goldLight, cloak: '#2b3f5c',
    motif: ['clouds', 'rays'], weapon: 'spear', weaponSide: 'r', weaponTone: P.silver,
  },
  yuejin: {
    faction: 'wei', glyph: '乐', gender: 'm', face: 'angular', skin: '#dcab81',
    brow: 'thick', eyes: 'sharp', mouth: 'stern', beard: 'stubble', moustache: 'short',
    hairColor: P.ink,
    headgear: 'helmet_plume', headgearColor: '#4b6d92', headgearAccent: P.gold, plume: '#c8452f',
    attire: 'armor', costume: '#55779c', accent: '#2d4763', trim: P.gold, cloak: '#243a52',
    motif: ['flames', 'rays'], weapon: 'spear', weaponSide: 'l', weaponTone: P.silver,
  },
  guojia: {
    faction: 'wei', glyph: '嘉', gender: 'm', face: 'oval', skin: '#f0d5b8',
    brow: 'calm', eyes: 'calm', mouth: 'gentle', beard: 'none',
    hairColor: P.ink,
    headgear: 'jin', headgearColor: '#e3dbc8', headgearAccent: P.goldLight,
    attire: 'scholar', costume: '#6f8caf', accent: '#e9dfc8', trim: P.gold, cloak: '#223a57',
    motif: ['moon', 'clouds'], weapon: 'scroll', weaponSide: 'r', weaponTone: '#efe4cc',
  },
  caocao: {
    faction: 'wei', glyph: '曹', gender: 'm', face: 'angular', skin: '#e3b68e',
    brow: 'thick', eyes: 'glare', mouth: 'smirk', beard: 'full', moustache: 'handlebar',
    hairColor: P.ink,
    headgear: 'crown', headgearColor: '#1c2a36', headgearAccent: P.gold, plume: '#c8452f',
    attire: 'royal', costume: '#263a4d', accent: '#141c22', trim: P.gold, cloak: '#120f0e',
    motif: ['sun', 'clouds'], weapon: 'sword', weaponSide: 'r', weaponTone: P.silver,
    extras: ['tallCrown'],
  },
  pangde: {
    faction: 'wei', glyph: '庞', gender: 'm', face: 'square', skin: '#c99568', build: 'broad',
    brow: 'sword', eyes: 'fierce', mouth: 'grit', beard: 'full', moustache: 'full',
    hairColor: P.ink,
    headgear: 'helmet_plume', headgearColor: '#4e5d6b', headgearAccent: P.gold, plume: '#e9dfc8',
    attire: 'armor', costume: '#4e5d6b', accent: '#2c3944', trim: P.goldLight, cloak: '#222d36',
    motif: ['mountains', 'wind'], weapon: 'spear', weaponSide: 'r', weaponTone: P.silver,
    extras: ['scar'],
  },
  xunyu: {
    faction: 'wei', glyph: '彧', gender: 'm', face: 'oval', skin: '#f0d5b8',
    brow: 'calm', eyes: 'calm', mouth: 'neutral', beard: 'goatee_long', moustache: 'droop',
    hairColor: P.ink,
    headgear: 'jin', headgearColor: '#2b4663', headgearAccent: P.goldLight,
    attire: 'scholar', costume: '#e2d9c4', accent: '#4a6ea0', trim: P.gold, cloak: '#2b4a6e',
    motif: ['bamboo', 'clouds'], weapon: 'scroll', weaponSide: 'l', weaponTone: '#efe4cc',
  },
  simayi: {
    faction: 'wei', glyph: '懿', gender: 'm', face: 'gaunt', skin: '#e6c9ab',
    brow: 'sword', eyes: 'glare', mouth: 'smirk', beard: 'goatee_long', moustache: 'thin',
    hairColor: '#191512',
    headgear: 'jin', headgearColor: '#20272d', headgearAccent: '#8a744a',
    attire: 'scholar', costume: '#26323a', accent: '#415a78', trim: '#9c8a63', cloak: '#12171a',
    motif: ['smoke', 'moon'], weapon: 'fan', weaponSide: 'l', weaponTone: '#2b3238',
  },

  // ═══════════════════════ 蜀 ═══════════════════════
  mizhu: {
    faction: 'shu', glyph: '糜', gender: 'm', face: 'oval', skin: '#ecc7a3',
    brow: 'calm', eyes: 'calm', mouth: 'gentle', beard: 'none', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'jin', headgearColor: '#b04632', headgearAccent: P.goldLight,
    attire: 'robe', costume: '#d4b483', accent: '#9a3a2a', trim: P.gold, cloak: '#7a2f22',
    motif: ['clouds', 'sun'], weapon: 'scroll', weaponSide: 'l', weaponTone: '#f1e6cf',
  },
  liaohua: {
    faction: 'shu', glyph: '廖', gender: 'm', face: 'angular', skin: '#d19c72',
    brow: 'thick', eyes: 'fierce', mouth: 'stern', beard: 'goatee', moustache: 'short',
    hairColor: P.ink,
    headgear: 'headband', headgearColor: '#c9a03c', headgearAccent: '#8a6a33',
    attire: 'armor', costume: '#9c3e2d', accent: '#4a221a', trim: '#b08a52', cloak: '#3d1a14',
    motif: ['mountains', 'wind'], weapon: 'spear', weaponSide: 'l', weaponTone: P.silver,
  },
  huangyueying: {
    faction: 'shu', glyph: '月', gender: 'f', face: 'oval', skin: '#f3d9c0',
    brow: 'arched', eyes: 'bright', mouth: 'smile', beard: 'none',
    hairColor: P.ink,
    headgear: 'bun', headgearColor: P.ink, headgearAccent: P.gold, plume: '#3f8f7a',
    attire: 'female_robe', costume: '#d9c6a4', accent: '#c9533c', trim: P.gold, cloak: '#8a3b2b',
    motif: ['clouds', 'rays'], weapon: 'woodbird', weaponSide: 'l', weaponTone: '#b98d52',
    extras: ['simpleBun'],
  },
  huangzhong: {
    faction: 'shu', glyph: '黄', gender: 'm', face: 'square', skin: '#c99568',
    brow: 'thick', eyes: 'fierce', mouth: 'stern', beard: 'goatee_long', moustache: 'full',
    hairColor: '#d9d3c6', browColor: '#ddd7ca', beardColor: '#e6e0d3',
    headgear: 'helmet_plume', headgearColor: '#8f3f2c', headgearAccent: P.goldLight, plume: '#f0eadf',
    attire: 'armor', costume: '#a84531', accent: '#59251b', trim: P.goldLight, cloak: '#4c1d15',
    motif: ['sun', 'mountains'], weapon: 'bow', weaponSide: 'l', weaponTone: P.gold,
    extras: ['age'],
  },
  machao: {
    faction: 'shu', glyph: '马', gender: 'm', face: 'heroic', skin: '#e7bd95',
    brow: 'sword', eyes: 'sharp', mouth: 'neutral', beard: 'none', moustache: 'none',
    hairColor: P.ink,
    headgear: 'helm_lion', headgearColor: '#cfd8de', headgearAccent: P.gold, plume: '#c8452f',
    attire: 'royal', costume: '#cdd5da', accent: '#b23a2b', trim: P.gold, cloak: '#e9e2d2',
    motif: ['wind', 'sun'], weapon: 'spear', weaponSide: 'r', weaponTone: P.silver,
  },
  pangtong: {
    faction: 'shu', glyph: '凤', gender: 'm', face: 'gaunt', skin: '#d8b083',
    brow: 'thick', eyes: 'sharp', mouth: 'smirk', beard: 'goatee', moustache: 'thin',
    hairColor: '#211a16',
    headgear: 'jin', headgearColor: '#5a2a20', headgearAccent: '#e0b25f',
    attire: 'scholar', costume: '#8f3b2b', accent: '#e0b25f', trim: '#e0b25f', cloak: '#2b1a14',
    motif: ['feather', 'flames'], weapon: 'fan', weaponSide: 'r', weaponTone: '#d0a35c',
  },
  liubei: {
    faction: 'shu', glyph: '刘', gender: 'm', face: 'heroic', skin: '#ecc7a3',
    brow: 'calm', eyes: 'calm', mouth: 'gentle', beard: 'goatee', moustache: 'droop',
    hairColor: P.ink,
    headgear: 'mian', headgearColor: '#6e2419', headgearAccent: P.goldLight,
    attire: 'royal', costume: '#b1452f', accent: '#7a2a20', trim: P.goldLight, cloak: '#5a1d15',
    motif: ['sun', 'banners'], weapon: 'twin_swords', weaponSide: 'r', weaponTone: '#dfe6e2',
    extras: ['bigEars'],
  },
  zhangfei: {
    faction: 'shu', glyph: '张', gender: 'm', face: 'square', skin: '#c38f65', build: 'broad',
    brow: 'fierce', eyes: 'fierce', mouth: 'shout', beard: 'bristle', moustache: 'full',
    hairColor: P.ink,
    headgear: 'headband', headgearColor: '#2c2826', headgearAccent: P.gold,
    attire: 'armor', costume: '#33383b', accent: '#5a3a26', trim: '#b08a52', cloak: '#6e2419',
    motif: ['flames', 'mountains'], weapon: 'serpent_spear', weaponSide: 'l', weaponTone: '#8d9aa3',
  },
  zhaoyun: {
    faction: 'shu', glyph: '赵', gender: 'm', face: 'heroic', skin: '#eac6a1',
    brow: 'sword', eyes: 'sharp', mouth: 'neutral', beard: 'none', moustache: 'none',
    hairColor: P.ink,
    headgear: 'helmet_plume', headgearColor: '#d5dde2', headgearAccent: P.gold, plume: '#c8452f',
    attire: 'armor', costume: '#c3ccd3', accent: '#7f8f9b', trim: P.gold, cloak: '#a53a2c',
    motif: ['moon', 'clouds'], weapon: 'spear', weaponSide: 'r', weaponTone: '#e9eff2',
  },
  guanyu: {
    faction: 'shu', glyph: '关', gender: 'm', face: 'heroic', skin: '#cf8a62',
    brow: 'sword', eyes: 'phoenix', mouth: 'stern', beard: 'long', moustache: 'full',
    hairColor: P.ink, beardColor: '#17120f',
    headgear: 'turban', headgearColor: '#2f6b4d', headgearAccent: P.goldLight,
    attire: 'armor', costume: '#2f7050', accent: '#8a6a33', trim: P.goldLight, cloak: '#1f4a36',
    motif: ['sun', 'clouds'], weapon: 'guandao', weaponSide: 'r', weaponTone: P.goldLight,
  },
  jiangwei: {
    faction: 'shu', glyph: '姜', gender: 'm', face: 'heroic', skin: '#e3b68e',
    brow: 'sword', eyes: 'sharp', mouth: 'neutral', beard: 'none', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'guan', headgearColor: '#c1442f', headgearAccent: P.gold, plume: '#c8452f',
    attire: 'armor', costume: '#a94431', accent: '#3c5a80', trim: P.gold, cloak: '#2c4566',
    motif: ['mountains', 'rays'], weapon: 'spear', weaponSide: 'r', weaponTone: P.silver,
  },
  zhugeliang: {
    faction: 'shu', glyph: '亮', gender: 'm', face: 'oval', skin: '#f0d5b8',
    brow: 'calm', eyes: 'calm', mouth: 'gentle', beard: 'goatee_long', moustache: 'droop',
    hairColor: P.ink, beardColor: '#1f1916',
    headgear: 'jin', headgearColor: '#e6dcc6', headgearAccent: P.gold,
    attire: 'scholar', costume: '#e2d8c2', accent: '#22303a', trim: P.gold, cloak: '#8f3a2c',
    motif: ['clouds', 'moon'], weapon: 'fan', weaponSide: 'r', weaponTone: '#f3eee2',
  },

  // ═══════════════════════ 吴 ═══════════════════════
  ganning: {
    faction: 'wu', glyph: '甘', gender: 'm', face: 'angular', skin: '#c99568',
    brow: 'sword', eyes: 'fierce', mouth: 'grin', beard: 'stubble', moustache: 'short',
    hairColor: P.ink,
    headgear: 'headband', headgearColor: '#c8452f', headgearAccent: P.goldLight,
    attire: 'armor', costume: '#2a7466', accent: '#c8452f', trim: P.goldLight, cloak: '#123a34',
    motif: ['waves', 'wind'], weapon: 'saber', weaponSide: 'l', weaponTone: P.silver,
    extras: ['earring'],
  },
  sunshangxiang: {
    faction: 'wu', glyph: '香', gender: 'f', face: 'oval', skin: '#f3d9c0',
    brow: 'arched', eyes: 'fierce', mouth: 'smirk', beard: 'none',
    hairColor: P.ink,
    headgear: 'ponytail', headgearColor: P.ink, headgearAccent: P.goldLight, plume: '#c8452f',
    attire: 'female_armor', costume: '#2e7f6e', accent: '#c8452f', trim: P.goldLight, cloak: '#7d2b20',
    motif: ['flames', 'wind'], weapon: 'bow', weaponSide: 'l', weaponTone: P.gold,
    extras: ['earring'],
  },
  taishici: {
    faction: 'wu', glyph: '慈', gender: 'm', face: 'heroic', skin: '#e7bd95',
    brow: 'sword', eyes: 'sharp', mouth: 'stern', beard: 'goatee', moustache: 'handlebar',
    hairColor: P.ink,
    headgear: 'helm_wing', headgearColor: '#2c6f62', headgearAccent: P.gold, plume: '#e9dfc8',
    attire: 'armor', costume: '#2c6f62', accent: '#1d4540', trim: P.gold, cloak: '#8a2f24',
    motif: ['rays', 'wind'], weapon: 'ji', weaponSide: 'r', weaponTone: P.silver,
  },
  lvmeng: {
    faction: 'wu', glyph: '蒙', gender: 'm', face: 'angular', skin: '#e7c4a0',
    brow: 'calm', eyes: 'calm', mouth: 'stern', beard: 'goatee', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'hood', headgearColor: '#e8e2d6', headgearAccent: P.gold,
    attire: 'white_robe', costume: '#e8e2d6', accent: '#3e9a86', trim: P.gold, cloak: '#cfc8b8',
    motif: ['waves', 'moon'], weapon: 'sword', weaponSide: 'l', weaponTone: P.silver,
  },
  zhoutai: {
    faction: 'wu', glyph: '泰', gender: 'm', face: 'square', skin: '#c38f65', build: 'broad',
    brow: 'fierce', eyes: 'fierce', mouth: 'grit', beard: 'stubble', moustache: 'short',
    hairColor: P.ink,
    headgear: 'headband', headgearColor: '#1f5a50', headgearAccent: P.gold,
    attire: 'armor', costume: '#2a6a5c', accent: '#5a3a28', trim: '#b08a52', cloak: '#3a2a1f',
    motif: ['flames', 'mountains'], weapon: 'sword', weaponSide: 'r', weaponTone: P.silver,
    extras: ['scar', 'armorScar'],
  },
  huanggai: {
    faction: 'wu', glyph: '盖', gender: 'm', face: 'square', skin: '#c99568', build: 'broad',
    brow: 'thick', eyes: 'fierce', mouth: 'stern', beard: 'goatee_long', moustache: 'full',
    hairColor: '#d9d3c6', browColor: '#ddd7ca', beardColor: '#e6e0d3',
    headgear: 'topknot', headgearColor: '#1f5a50', headgearAccent: P.gold, plume: '#c8452f',
    attire: 'armor', costume: '#2f6a5f', accent: '#8a4a2e', trim: P.gold, cloak: '#4e2c1c',
    motif: ['flames', 'waves'], weapon: 'whip', weaponSide: 'r', weaponTone: '#7c8a96',
    extras: ['age'],
  },
  luxun: {
    faction: 'wu', glyph: '陆', gender: 'm', face: 'oval', skin: '#ead0b2',
    brow: 'sword', eyes: 'sharp', mouth: 'neutral', beard: 'none', moustache: 'none',
    hairColor: P.ink,
    headgear: 'jin', headgearColor: '#2b6e60', headgearAccent: P.goldLight,
    attire: 'scholar', costume: '#2b6e60', accent: '#e6dcc6', trim: P.goldLight, cloak: '#8a2f22',
    motif: ['flames', 'smoke'], weapon: 'sword', weaponSide: 'r', weaponTone: P.silver,
  },
  sunquan: {
    faction: 'wu', glyph: '权', gender: 'm', face: 'heroic', skin: '#e3b68e',
    brow: 'thick', eyes: 'sharp', eyeColor: '#46a78f', mouth: 'stern', beard: 'full', moustache: 'full',
    hairColor: '#1c1512', beardColor: '#5a3d68',
    headgear: 'crown', headgearColor: '#173f37', headgearAccent: P.goldLight, plume: '#3e9a86',
    attire: 'royal', costume: '#1f5f52', accent: '#c8452f', trim: P.goldLight, cloak: '#0f332d',
    motif: ['sun', 'waves'], weapon: 'sword', weaponSide: 'r', weaponTone: P.silver,
    extras: ['tallCrown'],
  },
  sunce: {
    faction: 'wu', glyph: '策', gender: 'm', face: 'heroic', skin: '#e7bd95',
    brow: 'sword', eyes: 'sharp', mouth: 'grin', beard: 'none', moustache: 'none',
    hairColor: P.ink,
    headgear: 'guan', headgearColor: '#c1442f', headgearAccent: P.gold, plume: '#c8452f',
    attire: 'armor', costume: '#2f806f', accent: '#c8452f', trim: P.gold, cloak: '#8e2f22',
    motif: ['rays', 'sun'], weapon: 'spear', weaponSide: 'l', weaponTone: P.silver,
  },
  zhouyu: {
    faction: 'wu', glyph: '瑜', gender: 'm', face: 'heroic', skin: '#edd2b6',
    brow: 'sword', eyes: 'phoenix', mouth: 'neutral', beard: 'none', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'jin', headgearColor: '#ece2cc', headgearAccent: P.goldLight,
    attire: 'armor', costume: '#b84935', accent: '#e9dfc8', trim: P.goldLight, cloak: '#1b4a41',
    motif: ['flames', 'smoke'], weapon: 'sword', weaponSide: 'r', weaponTone: P.silver,
  },

  // ═══════════════════════ 群 ═══════════════════════
  zhangbao: {
    faction: 'qun', glyph: '宝', gender: 'm', face: 'angular', skin: '#d19c72',
    brow: 'thick', eyes: 'fierce', mouth: 'grit', beard: 'goatee', moustache: 'handlebar',
    hairColor: P.ink,
    headgear: 'turban', headgearColor: '#c9a03c', headgearAccent: '#8a6a33',
    attire: 'cloth', costume: '#c9a03c', accent: '#7a3a24', trim: '#8a6a33', cloak: '#6e3a22',
    motif: ['talisman', 'flames'], weapon: 'sword', weaponSide: 'l', weaponTone: P.silver,
  },
  panfeng: {
    faction: 'qun', glyph: '潘', gender: 'm', face: 'round', skin: '#d9a57c', build: 'broad',
    brow: 'thick', eyes: 'calm', mouth: 'grin', beard: 'none', moustache: 'handlebar',
    hairColor: P.ink,
    headgear: 'helmet_plume', headgearColor: '#b08a52', headgearAccent: P.goldLight, plume: '#c8452f',
    attire: 'armor', costume: '#b08a52', accent: '#c8452f', trim: P.goldLight, cloak: '#5a1e16',
    motif: ['banners', 'sun'], weapon: 'axe', weaponSide: 'r', weaponTone: P.silver,
  },
  huatuo: {
    faction: 'qun', glyph: '华', gender: 'm', face: 'gaunt', skin: '#e6c5a3',
    brow: 'calm', eyes: 'calm', mouth: 'gentle', beard: 'goatee_long', moustache: 'droop',
    hairColor: '#d9d3c6', browColor: '#ddd7ca', beardColor: '#e9e4d8',
    headgear: 'jin', headgearColor: '#d8ccb0', headgearAccent: '#8a6a33',
    attire: 'scholar', costume: '#cfc2a3', accent: '#4f7f63', trim: '#8a6a33', cloak: '#3f6b56',
    motif: ['bamboo', 'clouds'], weapon: 'gourd_staff', weaponSide: 'r', weaponTone: '#b98d52',
    extras: ['age'],
  },
  diaochan: {
    faction: 'qun', glyph: '貂', gender: 'f', face: 'oval', skin: '#f4dcc6',
    brow: 'arched', eyes: 'smile', mouth: 'soft', beard: 'none',
    hairColor: P.ink,
    headgear: 'bun', headgearColor: P.ink, headgearAccent: P.goldLight, plume: '#c8452f',
    attire: 'female_robe', costume: '#c24a36', accent: '#e6c891', trim: P.goldLight, cloak: '#efe2c8',
    motif: ['moon', 'clouds'], weapon: 'roundfan', weaponSide: 'l', weaponTone: '#f0e2c8',
    extras: ['hairpinDrop', 'earrings'],
  },
  gongsunzan: {
    faction: 'qun', glyph: '瓒', gender: 'm', face: 'heroic', skin: '#e3b68e',
    brow: 'sword', eyes: 'sharp', mouth: 'neutral', beard: 'goatee', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'helmet_plume', headgearColor: '#d5d9dc', headgearAccent: P.gold, plume: '#f0eadf',
    attire: 'armor', costume: '#d5d9dc', accent: '#8a99a4', trim: P.gold, cloak: '#efe9dc',
    motif: ['banners', 'wind'], weapon: 'spear', weaponSide: 'r', weaponTone: P.silver,
  },
  yuanshao: {
    faction: 'qun', glyph: '袁', gender: 'm', face: 'heroic', skin: '#ecc7a3',
    brow: 'sword', eyes: 'calm', mouth: 'smirk', beard: 'goatee', moustache: 'handlebar',
    hairColor: P.ink,
    headgear: 'crown', headgearColor: '#b58f52', headgearAccent: P.goldLight, plume: '#c8452f',
    attire: 'royal', costume: '#b58f52', accent: '#7a2b20', trim: P.goldLight, cloak: '#5f1f17',
    motif: ['banners', 'clouds'], weapon: 'sword', weaponSide: 'l', weaponTone: P.silver,
    extras: ['tallCrown'],
  },
  yanliang: {
    faction: 'qun', glyph: '颜', gender: 'm', face: 'square', skin: '#c99568', build: 'broad',
    brow: 'fierce', eyes: 'fierce', mouth: 'grit', beard: 'full', moustache: 'full',
    hairColor: P.ink,
    headgear: 'helm_crest', headgearColor: '#8f6b3c', headgearAccent: '#e2b878', plume: '#c8452f',
    attire: 'armor', costume: '#8f6b3c', accent: '#4a3420', trim: '#e2b878', cloak: '#3d2414',
    motif: ['flames', 'mountains'], weapon: 'saber', weaponSide: 'r', weaponTone: P.silver,
  },
  jiling: {
    faction: 'qun', glyph: '纪', gender: 'm', face: 'square', skin: '#cf996f', build: 'broad',
    brow: 'thick', eyes: 'fierce', mouth: 'stern', beard: 'bristle', moustache: 'full',
    hairColor: P.ink,
    headgear: 'helmet', headgearColor: '#9a7343', headgearAccent: P.goldLight, plume: '#c8452f',
    attire: 'armor', costume: '#9a7343', accent: '#4d3622', trim: P.goldLight, cloak: '#352314',
    motif: ['mountains', 'rays'], weapon: 'sanjian', weaponSide: 'r', weaponTone: P.silver,
  },
  liru: {
    faction: 'qun', glyph: '李', gender: 'm', face: 'gaunt', skin: '#e0c5a4',
    brow: 'calm', eyes: 'glare', mouth: 'smirk', beard: 'goatee_long', moustache: 'thin',
    hairColor: '#1c1613',
    headgear: 'jin', headgearColor: '#2c241a', headgearAccent: '#8f7a4c',
    attire: 'scholar', costume: '#6a5333', accent: '#c8452f', trim: P.gold, cloak: '#241a10',
    motif: ['smoke', 'moon'], weapon: 'goblet', weaponSide: 'l', weaponTone: P.goldLight,
  },
  dongzhuo: {
    faction: 'qun', glyph: '董', gender: 'm', face: 'round', skin: '#c8946a', build: 'huge',
    brow: 'fierce', eyes: 'fierce', mouth: 'arrogant', beard: 'full', moustache: 'full',
    hairColor: '#1a1411',
    headgear: 'crown', headgearColor: '#7a5a22', headgearAccent: P.goldLight, plume: '#c8452f',
    attire: 'royal', costume: '#5a2a1e', accent: '#b08a52', trim: P.goldLight, cloak: '#24110d',
    motif: ['flames', 'smoke'], weapon: 'none',
    extras: ['tallCrown'],
  },
  lvbu: {
    faction: 'qun', glyph: '吕', gender: 'm', face: 'heroic', skin: '#e5b992',
    brow: 'sword', eyes: 'fierce', mouth: 'smirk', beard: 'none', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'pheasant', headgearColor: '#c1442f', headgearAccent: P.goldLight, plume: '#c99552',
    attire: 'royal', costume: '#7a2a20', accent: '#1d1a18', trim: P.goldLight, cloak: '#9c2f22',
    motif: ['flames', 'sun'], weapon: 'halberd', weaponSide: 'r', weaponTone: P.goldLight,
  },
  zhangjiao: {
    faction: 'qun', glyph: '角', gender: 'm', face: 'gaunt', skin: '#d8b083',
    brow: 'sword', eyes: 'glare', mouth: 'stern', beard: 'goatee_long', moustache: 'droop',
    hairColor: '#231b15',
    headgear: 'turban', headgearColor: '#c9a03c', headgearAccent: P.goldLight,
    attire: 'scholar', costume: '#c9a03c', accent: '#6e3a22', trim: '#e2b878', cloak: '#7a5a22',
    motif: ['talisman', 'clouds'], weapon: 'staff', weaponSide: 'r', weaponTone: '#b98d52',
  },

  // ═══════════════════════ 衍生牌 ═══════════════════════
  token_huangjin: {
    faction: 'qun', glyph: '符', gender: 'm', face: 'angular', skin: '#d2a077',
    brow: 'thick', eyes: 'fierce', mouth: 'stern', beard: 'goatee', moustache: 'short',
    hairColor: P.ink,
    headgear: 'turban', headgearColor: '#b08a3a', headgearAccent: '#e2b878',
    attire: 'cloth', costume: '#b9903f', accent: '#6e3a24', trim: '#e2b878', cloak: '#5c3a1e',
    motif: ['talisman', 'clouds'], weapon: 'talisman', weaponSide: 'l', weaponTone: '#f0d27a',
  },
  token_baima: {
    faction: 'qun', glyph: '义', gender: 'm', face: 'heroic', skin: '#eac6a1',
    brow: 'sword', eyes: 'sharp', mouth: 'neutral', beard: 'none', moustache: 'none',
    hairColor: P.ink,
    headgear: 'helmet_plume', headgearColor: '#d5d9dc', headgearAccent: P.gold, plume: '#f0eadf',
    attire: 'armor', costume: '#d7dbde', accent: '#8c9aa3', trim: P.gold, cloak: '#ece6d8',
    motif: ['horse', 'wind'], weapon: 'spear', weaponSide: 'r', weaponTone: P.silver,
  },
  token_xiliang: {
    faction: 'shu', glyph: '骑', gender: 'm', face: 'square', skin: '#c99568', build: 'broad',
    brow: 'fierce', eyes: 'glare', mouth: 'grit', beard: 'stubble', moustache: 'short',
    hairColor: P.ink,
    headgear: 'helmet', headgearColor: '#3b4852', headgearAccent: P.gold, plume: '#c9533c',
    attire: 'armor', costume: '#3b4852', accent: '#8f2f22', trim: P.gold, cloak: '#7a251b',
    motif: ['mountains', 'wind'], weapon: 'saber', weaponSide: 'r', weaponTone: P.silver,
  },
  token_huangjin_guard: {
    faction: 'qun', glyph: '力', gender: 'm', face: 'round', skin: '#b98257', build: 'huge',
    brow: 'fierce', eyes: 'fierce', mouth: 'shout', beard: 'bristle', moustache: 'full',
    hairColor: P.ink,
    headgear: 'bald_band', headgearColor: '#b08a3a', headgearAccent: '#e2b878',
    attire: 'bare', costume: '#b08a52', accent: '#6e3a24', trim: '#c9a25a',
    motif: ['flames', 'mountains'], weapon: 'mace', weaponSide: 'r', weaponTone: P.iron,
  },
  token_garrison: {
    faction: 'qun', glyph: '守', gender: 'm', face: 'square', skin: '#d9a57c',
    brow: 'thick', eyes: 'calm', mouth: 'stern', beard: 'goatee', moustache: 'thin',
    hairColor: P.ink,
    headgear: 'helmet', headgearColor: '#7c6a48', headgearAccent: '#c9a25a',
    attire: 'armor', costume: '#7c6a48', accent: '#41402f', trim: '#c9a25a', cloak: '#2f2c1f',
    motif: ['wall', 'banners'], weapon: 'shield_spear', weaponSide: 'r', weaponTone: P.silver,
  },
};

/** 未知 id 的通用武将：仍保持完整构图与漆器金线质感 */
export const FALLBACK_PORTRAIT: PortraitSpec = {
  faction: 'qun', glyph: '将', gender: 'm', face: 'heroic', skin: '#e2b48c',
  brow: 'sword', eyes: 'sharp', mouth: 'neutral', beard: 'goatee', moustache: 'thin',
  hairColor: P.ink,
  headgear: 'guan', headgearColor: '#c9a25a', headgearAccent: P.goldLight, plume: '#c8452f',
  attire: 'armor', costume: '#6f5a3c', accent: '#3a2c1b', trim: P.gold, cloak: '#2a1d12',
  motif: ['mountains', 'clouds'], weapon: 'spear', weaponSide: 'r', weaponTone: P.silver,
};

export function getPortraitSpec(defId: string): { spec: PortraitSpec; known: boolean } {
  const spec = PORTRAITS[defId];
  if (spec) return { spec, known: true };
  return { spec: { ...FALLBACK_PORTRAIT, glyph: '将' }, known: false };
}

export const PORTRAIT_IDS: string[] = Object.keys(PORTRAITS);
