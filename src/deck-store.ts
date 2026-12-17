import { CARD_MAP } from './game/cards';
import { PRESET_DECKS, DEFAULT_DECK_ID, type DeckFaction, type DeckPreset } from './game/decks';
import { readStorageJson, writeStorageJson } from './storage-utils';

export interface CustomDeck {
  id: string;
  name: string;
  faction: DeckFaction;
  tagline: string;
  description: string;
  cards: string[];
}

export function sanitizeCustomDecks(raw: unknown): CustomDeck[] {
  if (!Array.isArray(raw)) return [];
  const result: CustomDeck[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.id !== 'string' || typeof obj.name !== 'string') continue;
    if (!Array.isArray(obj.cards)) continue;
    const cards = obj.cards.filter(
      (id): id is string => typeof id === 'string' && Boolean(CARD_MAP[id]) && !CARD_MAP[id].token,
    );
    const unique = Array.from(new Set(cards)).slice(0, 12);
    if (unique.length === 0) continue;
    const faction: DeckFaction = obj.faction === 'wei' || obj.faction === 'shu' || obj.faction === 'wu' || obj.faction === 'qun' ? obj.faction : 'mixed';
    result.push({
      id: obj.id,
      name: obj.name.slice(0, 16),
      faction,
      tagline: typeof obj.tagline === 'string' ? obj.tagline : '自定义牌组',
      description: typeof obj.description === 'string' ? obj.description : '自出机杼的十二员武将。',
      cards: unique,
    });
  }
  return result.slice(0, 20);
}

export function loadCustomDecks(): CustomDeck[] {
  return sanitizeCustomDecks(readStorageJson('custom-decks'));
}

export function saveCustomDecks(decks: CustomDeck[]): void {
  writeStorageJson('custom-decks', decks);
}

export function getAllDecks(customDecks: CustomDeck[]): DeckPreset[] {
  return [
    ...PRESET_DECKS,
    ...customDecks.map((deck) => ({ ...deck, preset: false })),
  ];
}

export function loadActiveDeckId(): string {
  const raw = readStorageJson('active-deck');
  return typeof raw === 'string' && raw.length > 0 ? raw : DEFAULT_DECK_ID;
}

export function saveActiveDeckId(id: string): void {
  writeStorageJson('active-deck', id);
}
