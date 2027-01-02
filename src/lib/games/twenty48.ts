import { Direction } from "./shared";

export const TWENTY48_SIZE = 4;
export const TWENTY48_TARGETS = [64, 128, 256, 512, 1024, 2048, 4096];
export type Twenty48Board = number[][];

export function createTwenty48Board(rng: () => number = Math.random): Twenty48Board {
  const empty = Array.from({ length: TWENTY48_SIZE }, () => Array<number>(TWENTY48_SIZE).fill(0));
  return addTwenty48Tile(addTwenty48Tile(empty, rng), rng);
}

/** Slides one row towards index 0; each tile merges at most once per move. */
export function slideTwenty48Line(line: number[]): { line: number[]; gained: number } {
  const tiles = line.filter(value => value !== 0);
  const merged: number[] = [];
  let gained = 0;
  for (let index = 0; index < tiles.length; index += 1) {
    if (tiles[index] === tiles[index + 1]) {
      merged.push(tiles[index] * 2);
      gained += tiles[index] * 2;
      index += 1;
    } else {
      merged.push(tiles[index]);
    }
  }
  while (merged.length < line.length) merged.push(0);
  return { line: merged, gained };
}

export function moveTwenty48(board: Twenty48Board, direction: Direction): { board: Twenty48Board; gained: number; moved: boolean } {
  const size = board.length;
  const next = board.map(row => [...row]);
  let gained = 0;
  for (let index = 0; index < size; index += 1) {
    const horizontal = direction === "left" || direction === "right";
    const reversed = direction === "right" || direction === "down";
    let line = horizontal ? [...board[index]] : board.map(row => row[index]);
    if (reversed) line.reverse();
    const result = slideTwenty48Line(line);
    line = reversed ? [...result.line].reverse() : result.line;
    gained += result.gained;
    line.forEach((value, position) => {
      if (horizontal) next[index][position] = value;
      else next[position][index] = value;
    });
  }
  const moved = next.some((row, y) => row.some((value, x) => value !== board[y][x]));
  return { board: next, gained, moved };
}

export function addTwenty48Tile(board: Twenty48Board, rng: () => number = Math.random): Twenty48Board {
  const empty: { x: number; y: number }[] = [];
  board.forEach((row, y) => row.forEach((value, x) => { if (value === 0) empty.push({ x, y }); }));
  if (empty.length === 0) return board;
  const spot = empty[Math.floor(rng() * empty.length)];
  const next = board.map(row => [...row]);
  next[spot.y][spot.x] = rng() < 0.9 ? 2 : 4;
  return next;
}

export function canMoveTwenty48(board: Twenty48Board): boolean {
  return board.some((row, y) => row.some((value, x) =>
    value === 0 || value === row[x + 1] || value === board[y + 1]?.[x]));
}

export function getTwenty48MaxTile(board: Twenty48Board): number {
  return Math.max(...board.flat());
}

/** Level 1 aims for 64; each target reached moves the listener up, ending at 4096 on level 7. */
export function getTwenty48Level(maxTile: number): number {
  const reached = TWENTY48_TARGETS.filter(target => maxTile >= target).length;
  return Math.min(TWENTY48_TARGETS.length, reached + 1);
}

export function hasWonTwenty48(maxTile: number): boolean {
  return maxTile >= TWENTY48_TARGETS[TWENTY48_TARGETS.length - 1];
}
