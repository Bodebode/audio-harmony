export type TicTacToeMark = "X" | "O";
export type TicTacToeCell = TicTacToeMark | null;
export type TicTacToeBoard = TicTacToeCell[];
export type TicTacToeDifficulty = "easy" | "medium" | "hard" | number;

export const TIC_TAC_TOE_WIN_LENGTH = 4;
/** With fading marks on, each player can only ever keep this many marks on the board. */
export const TIC_TAC_TOE_MAX_MARKS = 5;
/** Each side may remove one opponent mark per match. */
export const TIC_TAC_TOE_BREAKS_PER_MATCH = 1;

export interface TicTacToeStage {
  level: number;
  size: number;
  name: string;
  hint: string;
  /** Squares that cannot be played and can never complete a line. */
  blocked: number[];
  /** Empty squares that count towards a line for whichever player is building it. */
  wild: number[];
  /** When true, a player's oldest mark disappears as they place their next one. */
  fading: boolean;
}

export interface TicTacToeMatch {
  board: TicTacToeBoard;
  stage: TicTacToeStage;
  turn: TicTacToeMark;
  /** Played square indexes per player, oldest first. */
  order: Record<TicTacToeMark, number[]>;
  breaksLeft: Record<TicTacToeMark, number>;
}

export type TicTacToeOutcome =
  | { status: "playing" }
  | { status: "win"; mark: TicTacToeMark; line: number[] }
  | { status: "draw" }
  | { status: "points"; mark: TicTacToeMark; scores: Record<TicTacToeMark, number> };

const FIVE = 5;
const SIX = 6;

/** Levels 1-7 each add one new twist to the board itself, not just a stronger computer. */
export const TIC_TAC_TOE_STAGES: TicTacToeStage[] = [
  { level: 1, size: FIVE, name: "Open Board", hint: "A clear 5×5 board and a computer that still misses its chances.", blocked: [], wild: [], fading: false },
  { level: 2, size: FIVE, name: "Open Board", hint: "The same clear board, but the computer now takes its wins.", blocked: [], wild: [], fading: false },
  { level: 3, size: FIVE, name: "Wild Centre", hint: "The centre square belongs to whoever builds through it.", blocked: [], wild: [12], fading: false },
  { level: 4, size: FIVE, name: "Stone Lanes", hint: "Four stone squares block the middle lanes — build around them.", blocked: [6, 8, 16, 18], wild: [], fading: false },
  { level: 5, size: SIX, name: "Big Board", hint: "A roomier 6×6 board gives you more room to set up a trap.", blocked: [], wild: [], fading: false },
  { level: 6, size: SIX, name: "Stone and Wild", hint: "Stones narrow the 6×6 board while the two centre squares stay wild.", blocked: [7, 9, 25, 27], wild: [14, 21], fading: false },
  { level: 7, size: SIX, name: "Fading Board", hint: "Stones, wild centres, and marks that fade — you can only keep five on the board.", blocked: [7, 9, 25, 27], wild: [14, 21], fading: true },
];

const LINES_BY_SIZE = new Map<number, number[][]>();

export function getTicTacToeStage(level: number): TicTacToeStage {
  const clamped = Math.max(1, Math.min(TIC_TAC_TOE_STAGES.length, Math.floor(level) || 1));
  return TIC_TAC_TOE_STAGES[clamped - 1];
}

/** Either winner (or count-back/draw) can advance, but never beyond the final stage. */
export function getTicTacToeNextLevel(level: number, outcome: TicTacToeOutcome): number | null {
  const current = getTicTacToeStage(level).level;
  return outcome.status !== "playing" && current < TIC_TAC_TOE_STAGES.length ? current + 1 : null;
}

export function getTicTacToeLines(size: number): number[][] {
  const cached = LINES_BY_SIZE.get(size);
  if (cached) return cached;
  const lines: number[][] = [];
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      for (const [rowStep, columnStep] of directions) {
        const endRow = row + rowStep * (TIC_TAC_TOE_WIN_LENGTH - 1);
        const endColumn = column + columnStep * (TIC_TAC_TOE_WIN_LENGTH - 1);
        if (endRow < 0 || endRow >= size || endColumn < 0 || endColumn >= size) continue;
        lines.push(Array.from({ length: TIC_TAC_TOE_WIN_LENGTH }, (_, offset) =>
          (row + rowStep * offset) * size + column + columnStep * offset,
        ));
      }
    }
  }
  LINES_BY_SIZE.set(size, lines);
  return lines;
}

/** Levels run 1-7; the older names map onto the matching strength. */
export function getTicTacToeLevel(difficulty: TicTacToeDifficulty): number {
  if (difficulty === "easy") return 2;
  if (difficulty === "medium") return 4;
  if (difficulty === "hard") return 7;
  return Math.max(1, Math.min(7, Math.floor(difficulty)));
}

function plainStage(board: TicTacToeBoard): TicTacToeStage {
  const size = Math.round(Math.sqrt(board.length)) || FIVE;
  return { ...TIC_TAC_TOE_STAGES[1], size };
}

export function createTicTacToeBoard(size = FIVE): TicTacToeBoard {
  return Array<TicTacToeCell>(size * size).fill(null);
}

export function createTicTacToeGame(
  level = 2,
  starter: TicTacToeMark = "X",
  fading?: boolean,
): TicTacToeMatch {
  const base = getTicTacToeStage(level);
  const stage: TicTacToeStage = { ...base, blocked: [...base.blocked], wild: [...base.wild], fading: fading ?? base.fading };
  return {
    board: createTicTacToeBoard(stage.size),
    stage,
    turn: starter,
    order: { X: [], O: [] },
    breaksLeft: { X: TIC_TAC_TOE_BREAKS_PER_MATCH, O: TIC_TAC_TOE_BREAKS_PER_MATCH },
  };
}

function otherMark(mark: TicTacToeMark): TicTacToeMark {
  return mark === "X" ? "O" : "X";
}

export function getTicTacToeWinner(board: TicTacToeBoard, stage: TicTacToeStage = plainStage(board)) {
  const wild = new Set(stage.wild);
  for (const line of getTicTacToeLines(stage.size)) {
    for (const mark of ["X", "O"] as TicTacToeMark[]) {
      const owns = line.filter(index => board[index] === mark).length;
      if (owns > 0 && line.every(index => board[index] === mark || wild.has(index))) {
        return { mark, line: [...line] };
      }
    }
  }
  return null;
}

export function isTicTacToeBoardFull(board: TicTacToeBoard, stage: TicTacToeStage = plainStage(board)): boolean {
  const blocked = new Set(stage.blocked);
  return board.every((cell, index) => cell !== null || blocked.has(index));
}

/** Lines the mark came one square short of winning — used to settle a filled board. */
export function getTicTacToeNearWins(board: TicTacToeBoard, stage: TicTacToeStage, mark: TicTacToeMark): number {
  const wild = new Set(stage.wild);
  const blocked = new Set(stage.blocked);
  const opponent = otherMark(mark);
  let count = 0;
  for (const line of getTicTacToeLines(stage.size)) {
    if (line.some(index => blocked.has(index))) continue;
    const own = line.filter(index => board[index] === mark || wild.has(index)).length;
    const other = line.filter(index => board[index] === opponent).length;
    if (own >= 3 && other <= 1) count += 1;
  }
  return count;
}

export function getTicTacToeOutcome(board: TicTacToeBoard, stage: TicTacToeStage): TicTacToeOutcome {
  const winner = getTicTacToeWinner(board, stage);
  if (winner) return { status: "win", ...winner };
  if (!isTicTacToeBoardFull(board, stage)) return { status: "playing" };
  if (stage.fading) return { status: "draw" };
  const scores: Record<TicTacToeMark, number> = {
    X: getTicTacToeNearWins(board, stage, "X"),
    O: getTicTacToeNearWins(board, stage, "O"),
  };
  if (scores.X === scores.O) return { status: "draw" };
  return { status: "points", mark: scores.X > scores.O ? "X" : "O", scores };
}

/** The mark that will vanish the next time its owner plays. */
export function getFadingIndices(match: TicTacToeMatch): number[] {
  if (!match.stage.fading) return [];
  return (["X", "O"] as TicTacToeMark[])
    .filter(mark => match.order[mark].length >= TIC_TAC_TOE_MAX_MARKS)
    .map(mark => match.order[mark][0]);
}

export function playTicTacToeMark(match: TicTacToeMatch, index: number): TicTacToeMatch | null {
  const { board, stage, turn } = match;
  if (board[index] !== null || stage.blocked.includes(index)) return null;
  const next = [...board];
  next[index] = turn;
  const order = { ...match.order, [turn]: [...match.order[turn], index] };
  if (stage.fading && order[turn].length > TIC_TAC_TOE_MAX_MARKS) {
    const [oldest, ...rest] = order[turn];
    next[oldest] = null;
    order[turn] = rest;
  }
  return { ...match, board: next, order, turn: otherMark(turn) };
}

/** Remove one opponent mark. Costs no turn, but each side only gets one per match. */
export function breakTicTacToeMark(match: TicTacToeMatch, index: number): TicTacToeMatch | null {
  const opponent = otherMark(match.turn);
  if (match.breaksLeft[match.turn] <= 0 || match.board[index] !== opponent) return null;
  const next = [...match.board];
  next[index] = null;
  return {
    ...match,
    board: next,
    order: { ...match.order, [opponent]: match.order[opponent].filter(used => used !== index) },
    breaksLeft: { ...match.breaksLeft, [match.turn]: match.breaksLeft[match.turn] - 1 },
  };
}

function getAvailable(board: TicTacToeBoard, stage: TicTacToeStage): number[] {
  const blocked = new Set(stage.blocked);
  return board.map((cell, index) => (cell === null && !blocked.has(index) ? index : -1)).filter(index => index >= 0);
}

function findWinningMoves(board: TicTacToeBoard, stage: TicTacToeStage, mark: TicTacToeMark): number[] {
  return getAvailable(board, stage).filter(index => {
    const next = [...board];
    next[index] = mark;
    return getTicTacToeWinner(next, stage)?.mark === mark;
  });
}

const LINE_SCORES = [0, 2, 14, 80, 10000];

function evaluateBoard(board: TicTacToeBoard, stage: TicTacToeStage, computer: TicTacToeMark): number {
  const opponent = otherMark(computer);
  const wild = new Set(stage.wild);
  const blocked = new Set(stage.blocked);
  let score = 0;
  for (const line of getTicTacToeLines(stage.size)) {
    if (line.some(index => blocked.has(index))) continue;
    const own = line.filter(index => board[index] === computer).length;
    const other = line.filter(index => board[index] === opponent).length;
    const wilds = line.filter(index => wild.has(index)).length;
    if (own > 0 && other > 0) continue;
    if (own > 0) score += LINE_SCORES[Math.min(4, own + wilds)];
    else if (other > 0) score -= LINE_SCORES[Math.min(4, other + wilds)];
  }
  return score;
}

/** Place a mark the way the real rules would, including dropping the oldest mark when fading. */
function simulateMark(
  board: TicTacToeBoard,
  stage: TicTacToeStage,
  mark: TicTacToeMark,
  index: number,
  order?: Record<TicTacToeMark, number[]>,
): TicTacToeBoard {
  const next = [...board];
  next[index] = mark;
  if (!stage.fading || !order) return next;
  const played = [...order[mark], index];
  if (played.length > TIC_TAC_TOE_MAX_MARKS) next[played[0]] = null;
  return next;
}

function chooseStrategicMove(
  board: TicTacToeBoard,
  stage: TicTacToeStage,
  computer: TicTacToeMark,
  level: number,
  order?: Record<TicTacToeMark, number[]>,
): number | null {
  const opponent = otherMark(computer);
  const centre = Math.floor(stage.size / 2) * stage.size + Math.floor(stage.size / 2);
  const scored = getAvailable(board, stage).map(index => {
    const next = simulateMark(board, stage, computer, index, order);
    let score = evaluateBoard(next, stage, computer);
    if (index === centre) score += 8;

    if (level >= 5) {
      const ownThreats = findWinningMoves(next, stage, computer).length;
      const opponentThreats = findWinningMoves(next, stage, opponent).length;
      score += ownThreats * 180;
      score -= opponentThreats * 500;
      if (level >= 6 && ownThreats > 1) score += 600;
    }

    if (level >= 7) {
      // Look one reply ahead without searching the whole game tree.
      let weakestReply = 0;
      for (const reply of getAvailable(next, stage)) {
        const afterReply = [...next];
        afterReply[reply] = opponent;
        weakestReply = Math.min(weakestReply, evaluateBoard(afterReply, stage, computer));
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
  stage: TicTacToeStage = plainStage(board),
  order?: Record<TicTacToeMark, number[]>,
): number | null {
  const available = getAvailable(board, stage);
  if (available.length === 0) return null;

  const level = getTicTacToeLevel(difficulty);
  const opponent = otherMark(computer);
  const winningMove = findWinningMoves(board, stage, computer)[0];

  if (level === 1) {
    return available.find(index => index !== winningMove) ?? available[0];
  }

  if (level >= 2 && winningMove !== undefined) return winningMove;

  if (level >= 3) {
    const blockingMove = findWinningMoves(board, stage, opponent)[0];
    if (blockingMove !== undefined) return blockingMove;
  }

  if (level >= 4) return chooseStrategicMove(board, stage, computer, level, order);

  const centre = Math.floor(stage.size / 2) * stage.size + Math.floor(stage.size / 2);
  if (available.includes(centre)) return centre;
  return available[0];
}
