export type TicTacToeMark = "X" | "O";
export type TicTacToeCell = TicTacToeMark | null;
export type TicTacToeBoard = TicTacToeCell[];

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

export function chooseTicTacToeMove(
  board: TicTacToeBoard,
  computer: TicTacToeMark = "O",
): number | null {
  const available = board.map((cell, index) => cell ? -1 : index).filter(index => index >= 0);
  if (available.length === 0) return null;

  const opponent: TicTacToeMark = computer === "O" ? "X" : "O";
  const findWinningMove = (mark: TicTacToeMark) => available.find(index => {
    const next = [...board];
    next[index] = mark;
    return getTicTacToeWinner(next)?.mark === mark;
  });

  const winningMove = findWinningMove(computer);
  if (winningMove !== undefined) return winningMove;

  const blockingMove = findWinningMove(opponent);
  if (blockingMove !== undefined) return blockingMove;

  return [4, 0, 2, 6, 8, 1, 3, 5, 7].find(index => available.includes(index)) ?? null;
}
