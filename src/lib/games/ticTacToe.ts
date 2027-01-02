export type TicTacToeMark = "X" | "O";
export type TicTacToeCell = TicTacToeMark | null;
export type TicTacToeBoard = TicTacToeCell[];
export type TicTacToeDifficulty = "easy" | "medium" | "hard" | number;

/** Levels run 1–7; the older names map onto the matching strength. */
export function getTicTacToeLevel(difficulty: TicTacToeDifficulty): number {
  if (difficulty === "easy") return 2;
  if (difficulty === "medium") return 4;
  if (difficulty === "hard") return 7;
  return Math.max(1, Math.min(7, Math.floor(difficulty)));
}

export const TIC_TAC_TOE_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const;

export function createTicTacToeBoard(): TicTacToeBoard {
  return Array<TicTacToeCell>(9).fill(null);
}

export function getTicTacToeWinner(board: TicTacToeBoard) {
  for (const line of TIC_TAC_TOE_LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark && mark === board[b] && mark === board[c]) {
      return { mark, line: [...line] };
    }
  }
  return null;
}

function minimaxTicTacToe(
  board: TicTacToeBoard,
  depth: number,
  maximizing: boolean,
  computer: TicTacToeMark,
  maxDepth = 9,
): number {
  const opponent: TicTacToeMark = computer === "O" ? "X" : "O";
  const winner = getTicTacToeWinner(board);
  if (winner?.mark === computer) return 10 - depth;
  if (winner?.mark === opponent) return depth - 10;
  if (board.every(cell => cell !== null) || depth >= maxDepth) return 0;

  let best = maximizing ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
  for (let index = 0; index < board.length; index += 1) {
    if (board[index] !== null) continue;
    board[index] = maximizing ? computer : opponent;
    const score = minimaxTicTacToe(board, depth + 1, !maximizing, computer, maxDepth);
    board[index] = null;
    best = maximizing ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

export function chooseTicTacToeMove(
  board: TicTacToeBoard,
  computer: TicTacToeMark = "O",
  difficulty: TicTacToeDifficulty = "medium",
): number | null {
  const available = board.map((cell, index) => cell ? -1 : index).filter(index => index >= 0);
  if (available.length === 0) return null;

  const level = getTicTacToeLevel(difficulty);
  const opponent: TicTacToeMark = computer === "O" ? "X" : "O";
  const findWinningMove = (mark: TicTacToeMark) => available.find(index => {
    const next = [...board];
    next[index] = mark;
    return getTicTacToeWinner(next)?.mark === mark;
  });

  if (level >= 2) {
    const winningMove = findWinningMove(computer);
    if (winningMove !== undefined) return winningMove;
  }

  if (level >= 3) {
    const blockingMove = findWinningMove(opponent);
    if (blockingMove !== undefined) return blockingMove;
  }

  if (level <= 3) {
    const filled = board.filter(cell => cell !== null).length;
    const order = [1, 3, 5, 7, 0, 2, 6, 8, 4].filter(index => available.includes(index));
    return order[filled % order.length] ?? available[0];
  }

  if (level >= 5) {
    const maxDepth = level === 5 ? 2 : level === 6 ? 4 : 9;
    const copy = [...board];
    let bestMove = available[0];
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const index of [4, 0, 2, 6, 8, 1, 3, 5, 7].filter(cell => available.includes(cell))) {
      copy[index] = computer;
      const score = minimaxTicTacToe(copy, 0, false, computer, maxDepth);
      copy[index] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMove = index;
      }
    }
    return bestMove;
  }

  return [4, 0, 2, 6, 8, 1, 3, 5, 7].find(index => available.includes(index)) ?? null;
}
