export interface RngCarrier {
  rngState: number;
}

/** mulberry32 seed RNG; state is stored on the carrier so it serializes with GameState. */
export function random(carrier: RngCarrier): number {
  const a = (carrier.rngState = (carrier.rngState + 0x6d2b79f5) >>> 0);
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(carrier: RngCarrier, maxExclusive: number): number {
  if (maxExclusive <= 0) return 0;
  return Math.floor(random(carrier) * maxExclusive);
}

export function pickOne<T>(carrier: RngCarrier, items: readonly T[]): T {
  return items[randInt(carrier, items.length)];
}

export function shuffle<T>(carrier: RngCarrier, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(carrier, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function normalizeSeed(seed: number | undefined): number {
  if (seed === undefined || !Number.isFinite(seed)) return 20261216;
  return Math.floor(Math.abs(seed)) % 0xffffffff || 1;
}
