import { clampArcadeLevel, shuffleWith } from "./shared";

export const SUDOKU_HOLES_BY_LEVEL = [30, 35, 40, 44, 48, 51, 54];
export interface SudokuPuzzle { level: number; puzzle: number[]; solution: number[] }

function candidateMask(grid: number[], index: number): number {
  const row = Math.floor(index / 9);
  const column = index % 9;
  const boxRow = row - (row % 3);
  const boxColumn = column - (column % 3);
  let used = 0;
  for (let step = 0; step < 9; step += 1) {
    used |= 1 << grid[row * 9 + step];
    used |= 1 << grid[step * 9 + column];
    used |= 1 << grid[(boxRow + Math.floor(step / 3)) * 9 + boxColumn + (step % 3)];
  }
  return ~used & 0b1111111110;
}

/** Counts solutions up to `limit`, so a puzzle can be checked for exactly one answer. */
export function countSudokuSolutions(grid: number[], limit = 2): number {
  let best = -1;
  let bestMask = 0;
  let bestCount = 10;
  for (let index = 0; index < 81; index += 1) {
    if (grid[index] !== 0) continue;
    const mask = candidateMask(grid, index);
    let count = 0;
    for (let digit = 1; digit <= 9; digit += 1) if (mask & (1 << digit)) count += 1;
    if (count === 0) return 0;
    if (count < bestCount) {
      best = index;
      bestMask = mask;
      bestCount = count;
      if (count === 1) break;
    }
  }
  if (best === -1) return 1;
  let total = 0;
  for (let digit = 1; digit <= 9 && total < limit; digit += 1) {
    if (!(bestMask & (1 << digit))) continue;
    grid[best] = digit;
    total += countSudokuSolutions(grid, limit - total);
    grid[best] = 0;
  }
  return total;
}

export function isSudokuSolved(grid: number[]): boolean {
  if (grid.length !== 81 || grid.some(value => value < 1 || value > 9)) return false;
  for (let unit = 0; unit < 9; unit += 1) {
    const row = new Set<number>();
    const column = new Set<number>();
    const box = new Set<number>();
    for (let step = 0; step < 9; step += 1) {
      row.add(grid[unit * 9 + step]);
      column.add(grid[step * 9 + unit]);
      box.add(grid[(Math.floor(unit / 3) * 3 + Math.floor(step / 3)) * 9 + (unit % 3) * 3 + (step % 3)]);
    }
    if (row.size !== 9 || column.size !== 9 || box.size !== 9) return false;
  }
  return true;
}

export function createSolvedSudoku(rng: () => number = Math.random): number[] {
  const groups = () => shuffleWith([0, 1, 2], rng).flatMap(band => shuffleWith([0, 1, 2], rng).map(line => band * 3 + line));
  const rows = groups();
  const columns = groups();
  const digits = shuffleWith([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);
  return Array.from({ length: 81 }, (_, index) => {
    const row = rows[Math.floor(index / 9)];
    const column = columns[index % 9];
    return digits[(3 * (row % 3) + Math.floor(row / 3) + column) % 9];
  });
}

/** Higher levels leave fewer starting numbers; every puzzle keeps exactly one answer. */
export function createSudokuPuzzle(level: number, rng: () => number = Math.random): SudokuPuzzle {
  const safeLevel = clampArcadeLevel(level);
  const solution = createSolvedSudoku(rng);
  const puzzle = [...solution];
  let holes = 0;
  for (const index of shuffleWith(Array.from({ length: 81 }, (_, cell) => cell), rng)) {
    if (holes >= SUDOKU_HOLES_BY_LEVEL[safeLevel - 1]) break;
    const saved = puzzle[index];
    puzzle[index] = 0;
    if (countSudokuSolutions([...puzzle], 2) === 1) holes += 1;
    else puzzle[index] = saved;
  }
  return { level: safeLevel, puzzle, solution };
}
