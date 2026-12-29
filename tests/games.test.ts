import { describe, expect, it } from 'bun:test';
import {
  chooseTicTacToeMove,
  createTicTacToeBoard,
  getTicTacToeWinner,
} from '../src/lib/games/ticTacToe';
import {
  chooseConnectFourMove,
  createConnectFourBoard,
  dropConnectFourDisc,
  getConnectFourWinningCells,
  isConnectFourBoardFull,
} from '../src/lib/games/connectFour';
import {
  circleTouchesRect,
  createBreakerBricks,
  getPaddleBounceVelocity,
} from '../src/lib/games/brickBreaker';

describe('Tic-Tac-Toe', () => {
  it('detects a winning line and a draw board', () => {
    const board = ['X', 'X', 'X', null, 'O', null, 'O', null, null] as const;
    expect(getTicTacToeWinner([...board])?.line).toEqual([0, 1, 2]);
    expect(getTicTacToeWinner(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'])).toBeNull();
  });

  it('takes a win before blocking and blocks a listener win', () => {
    expect(chooseTicTacToeMove(['O', 'O', null, 'X', 'X', null, null, null, null])).toBe(2);
    expect(chooseTicTacToeMove(['X', 'X', null, null, 'O', null, null, null, null])).toBe(2);
  });

  it('uses the centre on an empty board and never changes the supplied board', () => {
    const board = createTicTacToeBoard();
    expect(chooseTicTacToeMove(board)).toBe(4);
    expect(board.every(cell => cell === null)).toBe(true);
    expect(chooseTicTacToeMove(Array(9).fill('X'))).toBeNull();
  });
});

describe('Connect Four', () => {
  it('drops discs to the lowest free row without mutating the board', () => {
    const board = createConnectFourBoard();
    const first = dropConnectFourDisc(board, 3, 1);
    const second = first && dropConnectFourDisc(first.board, 3, 2);
    expect(first?.row).toBe(5);
    expect(second?.row).toBe(4);
    expect(board[5][3]).toBeNull();
    expect(second?.board[5][3]).toBe(1);
    expect(second?.board[4][3]).toBe(2);
  });

  it('detects horizontal, vertical, and diagonal wins', () => {
    const horizontal = createConnectFourBoard();
    for (let column = 0; column < 4; column += 1) horizontal[5][column] = 1;
    expect(getConnectFourWinningCells(horizontal, 1)).toHaveLength(4);

    const vertical = createConnectFourBoard();
    for (let row = 2; row < 6; row += 1) vertical[row][2] = 2;
    expect(getConnectFourWinningCells(vertical, 2)).toHaveLength(4);

    const diagonal = createConnectFourBoard();
    diagonal[5][0] = 1;
    diagonal[4][1] = 1;
    diagonal[3][2] = 1;
    diagonal[2][3] = 1;
    expect(getConnectFourWinningCells(diagonal, 1)).toHaveLength(4);
  });

  it('rejects a full column and recognises a full board', () => {
    const board = createConnectFourBoard();
    for (let row = 0; row < 6; row += 1) board[row][0] = row % 2 === 0 ? 1 : 2;
    expect(dropConnectFourDisc(board, 0, 1)).toBeNull();
    const full = board.map(row => row.map((cell, column) => cell ?? ((column % 2 + 1) as 1 | 2)));
    expect(isConnectFourBoardFull(full)).toBe(true);
  });

  it('takes an immediate computer win and blocks an immediate listener win', () => {
    const win = createConnectFourBoard();
    for (let column = 0; column < 3; column += 1) win[5][column] = 2;
    expect(chooseConnectFourMove(win)).toBe(3);

    const block = createConnectFourBoard();
    for (let column = 0; column < 3; column += 1) block[5][column] = 1;
    expect(chooseConnectFourMove(block)).toBe(3);
  });
});

describe('Brick Breaker', () => {
  it('creates 28 positioned, active bricks', () => {
    const bricks = createBreakerBricks();
    expect(bricks).toHaveLength(28);
    expect(bricks.every(brick => brick.alive && brick.width > 0)).toBe(true);
    expect(bricks[0].y).toBe(44);
    expect(bricks[27].row).toBe(3);
  });

  it('bounces upward and steers according to the paddle contact point', () => {
    expect(getPaddleBounceVelocity(0).y).toBeLessThan(0);
    expect(getPaddleBounceVelocity(0).x).toBe(0);
    expect(getPaddleBounceVelocity(1).x).toBeGreaterThan(0);
    expect(getPaddleBounceVelocity(-1).x).toBeLessThan(0);
  });

  it('detects circle contact with a brick but not a distant rectangle', () => {
    const brick = { x: 20, y: 20, width: 50, height: 20 };
    expect(circleTouchesRect({ x: 15, y: 30, radius: 6 }, brick)).toBe(true);
    expect(circleTouchesRect({ x: 0, y: 0, radius: 4 }, brick)).toBe(false);
  });
});
