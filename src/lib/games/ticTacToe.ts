export type TicTacToeMark = "X" | "O";
export type TicTacToeCell = TicTacToeMark | null;
export type TicTacToeBoard = TicTacToeCell[];
export type TicTacToeDifficulty = "easy" | "medium" | "hard" | number;

export const TIC_TAC_TOE_SIZE = 5;
export const TIC_TAC_TOE_WIN_LENGTH = 4;

/** Levels run 1–7; the older names map onto the matching strength. */
export function getTicTacToeLevel(difficulty: TicTacToeDifficulty): number {
  if (difficulty === "easy") return 2;
  if (difficulty === "medium") return 4;
  if (difficulty === "hard") return 7;
  return Math.max(1, Math.min(7, Math.floor(difficulty)));
}

function buildLines(): number[][] {
  const lines: number[][] = [];
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];

  for (let row = 0; row < TIC_TAC_TOE_SIZE; row += 1) {
    for (let column = 0; column < TIC_TAC_TOE_SIZE; column += 1) {
      for (const [rowStep, columnStep] of directions) {
        const endRow = row + rowStep * (TIC_TAC_TOE_WIN_LENGTH - 1);
        const endColumn = column + columnStep * (TIC_TAC_TOE_WIN_LENGTH - 1);
        if (endRow < 0 || endRow >= TIC_TAC_TOE_SIZE || endColumn < 0 || endColumn >= TIC_TAC_TOE_SIZE) continue;
        lines.push(Array.from({ length: TIC_TAC_TOE_WIN_LENGTH }, (_, offset) =>
          (row + rowStep * offset) * TIC_TAC_TOE_SIZE + column + columnStep * offset,
        ));
      }
    }
  }
  return lines;
}

export const TIC_TAC_TOE_LINES = buildLines();

export function createTicTacToeBoard(): TicTacToeBoard {
  return Array<TicTacToeCell>(TIC_TAC_TOE_SIZE * TIC_TAC_TOE_SIZE).fill(null);
}

export function getTicTacToeWinner(board: TicTacToeBoard) {
  for (const line of TIC_TAC_TOE_LINES) {
    const mark = board[line[0]];
    if (mark && line.every(index => board[index] === mark)) {
      return { mark, line: [...line] };
    }
  }
  return null;
}

function getAvailable(board: TicTacToeBoard): number[] {
  return board.map((cell, index) => cell ? -1 : index).filter(index => index >= 0);
}

function findWinningMoves(board: TicTacToeBoard, mark: TicTacToeMark): number[] {
  return getAvailable(board).filter(index => {
    const next = [...board];
    next[index] = mark;
    return getTicTacToeWinner(next)?.mark === mark;
  });
}

const LINE_SCORES = [0, 2, 14, 80, 10000];

function evaluateBoard(board: TicTacToeBoard, computer: TicTacToeMark): number {
  const opponent: TicTacToeMark = computer === "O" ? "X" : "O";
  let score = 0;
  for (const line of TIC_TAC_TOE_LINES) {
    const own = line.filter(index => board[index] === computer).length;
    const other = line.filter(index => board[index] === opponent).length;
    if (own > 0 && other > 0) continue;
    if (own > 0) score += LINE_SCORES[own];
    if (other > 0) score -= LINE_SCORES[other];
  }
  return score;
}

function chooseStrategicMove(board: TicTacToeBoard, computer: TicTacToeMark, level: number): number | null {
  const opponent: TicTacToeMark = computer === "O" ? "X" : "O";
  const available = getAvailable(board);
  const scored = available.map(index => {
    const next = [...board];
    next[index] = computer;
    let score = evaluateBoard(next, computer);
    if (index === Math.floor(board.length / 2)) score += 8;

    if (level >= 5) {
      const ownThreats = findWinningMoves(next, computer).length;
      const opponentThreats = findWinningMoves(next, opponent).length;
      score += ownThreats * 180;
      score -= opponentThreats * 500;
      if (level >= 6 && ownThreats > 1) score += 600;
    }

    if (level >= 7) {
      // Look one reply ahead without searching the whole 25-cell game tree.
      let weakestReply = 0;
      for (const reply of getAvailable(next)) {
        const afterReply = [...next];
        afterReply[reply] = opponent;
        weakestReply = Math.min(weakestReply, evaluateBoard(afterReply, computer));
      }
      score += weakestReply * 0.35;
    }
    return { index, score };
  });

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored[0]?.index ?? null;
}

export function chooseTicTacToeMove(
  board: TicTacToeBoard,
  computer: TicTacToeMark = "O",
  difficulty: TicTacToeDifficulty = "medium",
): number | null {
  const available = getAvailable(board);
  if (available.length === 0) return null;

  const level = getTicTacToeLevel(difficulty);
  const opponent: TicTacToeMark = computer === "O" ? "X" : "O";
  const winningMove = findWinningMoves(board, computer)[0];

  if (level === 1) {
    return available.find(index => index !== winningMove) ?? available[0];
  }

  if (level >= 2 && winningMove !== undefined) return winningMove;

  if (level >= 3) {
    const blockingMove = findWinningMoves(board, opponent)[0];
    if (blockingMove !== undefined) return blockingMove;
  }

  if (level >= 4) return chooseStrategicMove(board, computer, level);

  const centre = Math.floor(board.length / 2);
  if (available.includes(centre)) return centre;
  return available[0];
}
