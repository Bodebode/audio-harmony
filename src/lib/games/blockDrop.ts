import { clampArcadeLevel, shuffleWith } from "./shared";

export const BLOCK_COLUMNS = 10;
export const BLOCK_ROWS = 20;
export const BLOCK_LINES_PER_LEVEL = 6;
export type BlockBoard = number[][];
export interface BlockPiece { type: number; matrix: number[][]; x: number; y: number }

export const BLOCK_SHAPES: number[][][] = [
  [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
  [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
  [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
  [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
  [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
];

const DROP_INTERVALS = [800, 650, 520, 410, 320, 240, 170];
const LINE_SCORES = [0, 100, 300, 500, 800];

export function createBlockBoard(): BlockBoard {
  return Array.from({ length: BLOCK_ROWS }, () => Array<number>(BLOCK_COLUMNS).fill(0));
}

export function createBlockBag(rng: () => number = Math.random): number[] {
  return shuffleWith(BLOCK_SHAPES.map((_, index) => index), rng);
}

export function spawnBlockPiece(type: number): BlockPiece {
  const matrix = BLOCK_SHAPES[type].map(row => [...row]);
  const firstFilledRow = matrix.findIndex(row => row.some(Boolean));
  return { type, matrix, x: Math.floor((BLOCK_COLUMNS - matrix.length) / 2), y: -firstFilledRow };
}

export function rotateBlockMatrix(matrix: number[][]): number[][] {
  const size = matrix.length;
  return matrix.map((row, y) => row.map((_, x) => matrix[size - 1 - x][y]));
}

export function blockPieceCollides(board: BlockBoard, piece: BlockPiece): boolean {
  return piece.matrix.some((row, rowIndex) => row.some((filled, columnIndex) => {
    if (!filled) return false;
    const x = piece.x + columnIndex;
    const y = piece.y + rowIndex;
    if (x < 0 || x >= BLOCK_COLUMNS || y >= BLOCK_ROWS) return true;
    return y >= 0 && board[y][x] !== 0;
  }));
}

export function moveBlockPiece(board: BlockBoard, piece: BlockPiece, dx: number, dy: number): BlockPiece | null {
  const moved = { ...piece, x: piece.x + dx, y: piece.y + dy };
  return blockPieceCollides(board, moved) ? null : moved;
}

/** Rotates clockwise, nudging sideways when a wall or block is in the way. */
export function rotateBlockPiece(board: BlockBoard, piece: BlockPiece): BlockPiece | null {
  const matrix = rotateBlockMatrix(piece.matrix);
  for (const nudge of [0, -1, 1, -2, 2]) {
    const rotated = { ...piece, matrix, x: piece.x + nudge };
    if (!blockPieceCollides(board, rotated)) return rotated;
  }
  return null;
}

export function lockBlockPiece(board: BlockBoard, piece: BlockPiece): BlockBoard {
  const next = board.map(row => [...row]);
  piece.matrix.forEach((row, rowIndex) => row.forEach((filled, columnIndex) => {
    const y = piece.y + rowIndex;
    if (filled && y >= 0 && y < BLOCK_ROWS) next[y][piece.x + columnIndex] = piece.type + 1;
  }));
  return next;
}

export function clearBlockLines(board: BlockBoard): { board: BlockBoard; cleared: number } {
  const remaining = board.filter(row => row.some(cell => cell === 0));
  const cleared = BLOCK_ROWS - remaining.length;
  const empty = Array.from({ length: cleared }, () => Array<number>(BLOCK_COLUMNS).fill(0));
  return { board: [...empty, ...remaining], cleared };
}

export function getBlockDropLevel(lines: number): number {
  return clampArcadeLevel(1 + Math.floor(Math.max(0, lines) / BLOCK_LINES_PER_LEVEL));
}

export function getBlockDropInterval(level: number): number {
  return DROP_INTERVALS[clampArcadeLevel(level) - 1];
}

export function getBlockDropLineScore(cleared: number, level: number): number {
  return (LINE_SCORES[Math.max(0, Math.min(4, cleared))] ?? 0) * clampArcadeLevel(level);
}
