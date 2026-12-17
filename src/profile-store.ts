import type { GameResult } from './game/types';
import { readStorageJson, writeStorageJson } from './storage-utils';

export interface PlayerProfile {
  merits: number;
  wins: number;
  losses: number;
  draws: number;
  streak: number;
  bestStreak: number;
  games: number;
}

export const DEFAULT_PROFILE: PlayerProfile = {
  merits: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  streak: 0,
  bestStreak: 0,
  games: 0,
};

function num(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function sanitizeProfile(raw: unknown): PlayerProfile {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PROFILE };
  const obj = raw as Record<string, unknown>;
  return {
    merits: Math.round(num(obj.merits, 0)),
    wins: Math.max(0, Math.round(num(obj.wins, 0))),
    losses: Math.max(0, Math.round(num(obj.losses, 0))),
    draws: Math.max(0, Math.round(num(obj.draws, 0))),
    streak: Math.max(0, Math.round(num(obj.streak, 0))),
    bestStreak: Math.max(0, Math.round(num(obj.bestStreak, 0))),
    games: Math.max(0, Math.round(num(obj.games, 0))),
  };
}

export function loadProfile(): PlayerProfile {
  return sanitizeProfile(readStorageJson('profile'));
}

export function saveProfile(profile: PlayerProfile): void {
  writeStorageJson('profile', profile);
}

export function updateProfile(profile: PlayerProfile, result: GameResult): PlayerProfile {
  const next: PlayerProfile = { ...profile, games: profile.games + 1 };
  if (result.winner === 'player') {
    next.wins += 1;
    next.merits += result.cubes;
    next.streak += 1;
    next.bestStreak = Math.max(next.bestStreak, next.streak);
  } else if (result.winner === 'enemy') {
    next.losses += 1;
    next.merits -= result.cubes;
    next.streak = 0;
  } else {
    next.draws += 1;
  }
  return next;
}
