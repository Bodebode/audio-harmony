import { clampArcadeLevel, shuffleWith } from "./shared";

export const MEMORY_SYMBOL_COUNT = 15;
const PAIRS_BY_LEVEL = [3, 4, 6, 8, 10, 12, 15];
const COLUMNS_BY_LEVEL = [3, 4, 4, 4, 5, 6, 6];

export interface MemoryCard { id: number; symbol: number }

export function getMemoryLevelConfig(level: number) {
  const safeLevel = clampArcadeLevel(level);
  return { level: safeLevel, pairs: PAIRS_BY_LEVEL[safeLevel - 1], columns: COLUMNS_BY_LEVEL[safeLevel - 1] };
}

export function createMemoryDeck(level: number, rng: () => number = Math.random): MemoryCard[] {
  const { pairs } = getMemoryLevelConfig(level);
  const symbols = shuffleWith(Array.from({ length: MEMORY_SYMBOL_COUNT }, (_, index) => index), rng).slice(0, pairs);
  return shuffleWith([...symbols, ...symbols], rng).map((symbol, id) => ({ id, symbol }));
}

export function isMemoryMatch(deck: MemoryCard[], first: number, second: number): boolean {
  return first !== second && deck[first]?.symbol === deck[second]?.symbol;
}
