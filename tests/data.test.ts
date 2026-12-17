import { CARD_LIST, TOKEN_LIST, CARD_MAP, getCardDef } from '../src/game/cards';
import { LOCATION_LIST } from '../src/game/locations';
import { PRESET_DECKS } from '../src/game/decks';
import { random, shuffle } from '../src/game/rng';

describe('static game data', () => {
  it('has 45 collectible cards and 5 tokens with unique ids and names', () => {
    expect(CARD_LIST).toHaveLength(45);
    expect(TOKEN_LIST).toHaveLength(5);
    const ids = [...CARD_LIST, ...TOKEN_LIST].map((c) => c.id);
    const names = [...CARD_LIST, ...TOKEN_LIST].map((c) => c.name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('keeps card costs, powers and copy valid', () => {
    for (const card of CARD_LIST) {
      expect(card.cost).toBeGreaterThanOrEqual(0);
      expect(card.cost).toBeLessThanOrEqual(6);
      expect(card.power).toBeGreaterThan(0);
      expect(card.text.length).toBeGreaterThan(0);
      expect(card.flavor.length).toBeGreaterThan(0);
      expect(card.title.length).toBeGreaterThan(0);
    }
    for (const token of TOKEN_LIST) {
      expect(token.token).toBe(true);
      expect(token.cost).toBe(0);
    }
  });

  it('covers every faction with at least ten generals', () => {
    for (const faction of ['wei', 'shu', 'wu', 'qun'] as const) {
      const count = CARD_LIST.filter((c) => c.faction === faction).length;
      expect(count).toBeGreaterThanOrEqual(10);
    }
  });

  it('has five valid 12-card preset decks', () => {
    expect(PRESET_DECKS).toHaveLength(5);
    const collectible = new Set(CARD_LIST.map((c) => c.id));
    for (const deck of PRESET_DECKS) {
      expect(deck.cards).toHaveLength(12);
      expect(new Set(deck.cards).size).toBe(12);
      for (const id of deck.cards) {
        expect(collectible.has(id)).toBe(true);
      }
      expect(deck.name.length).toBeGreaterThan(0);
    }
  });

  it('has 12 locations with unique ids and valid effects', () => {
    expect(LOCATION_LIST).toHaveLength(12);
    expect(new Set(LOCATION_LIST.map((l) => l.id)).size).toBe(12);
    for (const loc of LOCATION_LIST) {
      expect(loc.region.length).toBeGreaterThan(0);
      expect(loc.epithet.length).toBeGreaterThan(0);
      expect(loc.text.length).toBeGreaterThan(0);
      expect(loc.effect.kind.length).toBeGreaterThan(0);
    }
  });

  it('produces deterministic RNG sequences', () => {
    const a = { rngState: 99 };
    const b = { rngState: 99 };
    const seqA = [random(a), random(a), random(a)];
    const seqB = [random(b), random(b), random(b)];
    expect(seqA).toEqual(seqB);
    expect(seqA.every((x) => x >= 0 && x < 1)).toBe(true);
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(shuffle({ rngState: 7 }, items).slice().sort()).toEqual(items);
  });

  it('exposes only real card ids through CARD_MAP', () => {
    expect(getCardDef('lvbu').name).toBe('吕布');
    expect(CARD_LIST.every((c) => CARD_MAP[c.id] === c)).toBe(true);
  });
});
