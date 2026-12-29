export const CONNECT_FOUR_ROWS = 6;
export const CONNECT_FOUR_COLUMNS = 7;
export type ConnectFourPlayer = 1 | 2;
export type ConnectFourCell = ConnectFourPlayer | null;
export type ConnectFourBoard = ConnectFourCell[][];
export type BoardPosition = { row: number; column: number };
export type ConnectFourDifficulty = "easy" | "medium" | "hard";

export function createConnectFourBoard(): ConnectFourBoard {
  return Array.from({ length: CONNECT_FOUR_ROWS }, () =>
    Array<ConnectFourCell>(CONNECT_FOUR_COLUMNS).fill(null),
  );
}

export function getConnectFourDropRow(board: ConnectFourBoard, column: number): number | null {
  if (column < 0 || column >= CONNECT_FOUR_COLUMNS) return null;
  for (let row = CONNECT_FOUR_ROWS - 1; row >= 0; row -= 1) {
    if (!board[row][column]) return row;
  }
  return null;
}

export function dropConnectFourDisc(
  board: ConnectFourBoard,
  column: number,
  player: ConnectFourPlayer,
): { board: ConnectFourBoard; row: number } | null {
  const row = getConnectFourDropRow(board, column);
  if (row === null) return null;
  const next = board.map(line => [...line]);
  next[row][column] = player;
  return { board: next, row };
}

export function getConnectFourWinningCells(
  board: ConnectFourBoard,
  player: ConnectFourPlayer,
): BoardPosition[] {
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let row = 0; row < CONNECT_FOUR_ROWS; row += 1) {
    for (let column = 0; column < CONNECT_FOUR_COLUMNS; column += 1) {
      if (board[row][column] !== player) continue;
      for (const [rowStep, columnStep] of directions) {
        const cells = Array.from({ length: 4 }, (_, offset) => ({
          row: row + rowStep * offset,
          column: column + columnStep * offset,
        }));
        if (cells.every(cell =>
          cell.row >= 0 && cell.row < CONNECT_FOUR_ROWS &&
          cell.column >= 0 && cell.column < CONNECT_FOUR_COLUMNS &&
          board[cell.row][cell.column] === player
        )) return cells;
      }
    }
  }
  return [];
}

export function getValidConnectFourColumns(board: ConnectFourBoard): number[] {
  return [3, 2, 4, 1, 5, 0, 6].filter(column => getConnectFourDropRow(board, column) !== null);
}

function scoreWindow(window: ConnectFourCell[], player: ConnectFourPlayer): number {
  const opponent: ConnectFourPlayer = player === 1 ? 2 : 1;
  const own = window.filter(cell => cell === player).length;
  const theirs = window.filter(cell => cell === opponent).length;
  const empty = window.filter(cell => cell === null).length;
  if (own === 4) return 1000;
  if (own === 3 && empty === 1) return 12;
  if (own === 2 && empty === 2) return 3;
  if (theirs === 3 && empty === 1) return -10;
  return 0;
}

function scoreConnectFourBoard(board: ConnectFourBoard, player: ConnectFourPlayer): number {
  let score = board.reduce((total, row) =>
    total + (row[3] === player ? 6 : 0), 0);
  const windows: ConnectFourCell[][] = [];
  for (let row = 0; row < CONNECT_FOUR_ROWS; row += 1) {
    for (let column = 0; column <= CONNECT_FOUR_COLUMNS - 4; column += 1) {
      windows.push(board[row].slice(column, column + 4));
    }
  }
  for (let column = 0; column < CONNECT_FOUR_COLUMNS; column += 1) {
    for (let row = 0; row <= CONNECT_FOUR_ROWS - 4; row += 1) {
      windows.push(Array.from({ length: 4 }, (_, offset) => board[row + offset][column]));
    }
  }
  for (let row = 0; row <= CONNECT_FOUR_ROWS - 4; row += 1) {
    for (let column = 0; column <= CONNECT_FOUR_COLUMNS - 4; column += 1) {
      windows.push(Array.from({ length: 4 }, (_, offset) => board[row + offset][column + offset]));
      windows.push(Array.from({ length: 4 }, (_, offset) => board[row + 3 - offset][column + offset]));
    }
  }
  return windows.reduce((total, window) => total + scoreWindow(window, player), score);
}

function minimaxConnectFour(
  board: ConnectFourBoard,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  computer: ConnectFourPlayer,
): number {
  const opponent: ConnectFourPlayer = computer === 1 ? 2 : 1;
  if (getConnectFourWinningCells(board, computer).length > 0) return 10000 + depth;
  if (getConnectFourWinningCells(board, opponent).length > 0) return -10000 - depth;
  const valid = getValidConnectFourColumns(board);
  if (depth === 0 || valid.length === 0) return scoreConnectFourBoard(board, computer);

  if (maximizing) {
    let best = Number.NEGATIVE_INFINITY;
    for (const column of valid) {
      const move = dropConnectFourDisc(board, column, computer);
      if (!move) continue;
      best = Math.max(best, minimaxConnectFour(move.board, depth - 1, alpha, beta, false, computer));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  }

  let best = Number.POSITIVE_INFINITY;
  for (const column of valid) {
    const move = dropConnectFourDisc(board, column, opponent);
    if (!move) continue;
    best = Math.min(best, minimaxConnectFour(move.board, depth - 1, alpha, beta, true, computer));
    beta = Math.min(beta, best);
    if (alpha >= beta) break;
  }
  return best;
}

export function chooseConnectFourMove(
  board: ConnectFourBoard,
  computer: ConnectFourPlayer = 2,
  difficulty: ConnectFourDifficulty = "medium",
): number | null {
  const valid = getValidConnectFourColumns(board);
  if (valid.length === 0) return null;
  const opponent: ConnectFourPlayer = computer === 1 ? 2 : 1;

  for (const column of valid) {
    const move = dropConnectFourDisc(board, column, computer);
    if (move && getConnectFourWinningCells(move.board, computer).length > 0) return column;
  }

  if (difficulty === "easy") {
    const filled = board.flat().filter(cell => cell !== null).length;
    const outerOrder = [0, 6, 1, 5, 2, 4, 3].filter(column => valid.includes(column));
    return outerOrder[filled % outerOrder.length] ?? valid[0];
  }

  for (const column of valid) {
    const move = dropConnectFourDisc(board, column, opponent);
    if (move && getConnectFourWinningCells(move.board, opponent).length > 0) return column;
  }

  if (difficulty === "hard") {
    return valid.reduce((best, column) => {
      const move = dropConnectFourDisc(board, column, computer);
      if (!move) return best;
      const score = minimaxConnectFour(move.board, 3, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY, false, computer);
      return score > best.score ? { column, score } : best;
    }, { column: valid[0], score: Number.NEGATIVE_INFINITY }).column;
  }

  return valid.reduce((best, column) => {
    const move = dropConnectFourDisc(board, column, computer);
    if (!move) return best;
    const score = scoreConnectFourBoard(move.board, computer);
    return score > best.score ? { column, score } : best;
  }, { column: valid[0], score: Number.NEGATIVE_INFINITY }).column;
}

export function isConnectFourBoardFull(board: ConnectFourBoard): boolean {
  return board[0].every(cell => cell !== null);
}
