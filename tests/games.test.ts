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
  getBrickBreakerLevelConfig,
  getPaddleBounceVelocity,
  hitBreakerBrick,
} from '../src/lib/games/brickBreaker';

describe('Four to Win', () => {
  it('uses a 5×5 board and detects four in a row', () => {
    expect(createTicTacToeBoard()).toHaveLength(25);
    const board = createTicTacToeBoard();
    board[0] = 'X';
    board[1] = 'X';
    board[2] = 'X';
    board[3] = 'X';
    expect(getTicTacToeWinner(board)?.line).toEqual([0, 1, 2, 3]);
  });

  it('recognises a full-board draw without a four-cell line', () => {
    const board = ['X','X','X','O','X','O','X','O','O','X','O','O','O','X','O','X','X','X','O','O','X','O','X','X','X'];
    expect(getTicTacToeWinner(board)).toBeNull();
  });

  it('takes a win before blocking and blocks a listener win', () => {
    const win = createTicTacToeBoard();
    win[0] = 'O'; win[1] = 'O'; win[2] = 'O';
    expect(chooseTicTacToeMove(win)).toBe(3);
    const threat = createTicTacToeBoard();
    threat[0] = 'X'; threat[1] = 'X'; threat[2] = 'X';
    expect(chooseTicTacToeMove(threat)).toBe(3);
  });

  it('uses the centre on an empty board and never changes the supplied board', () => {
    const board = createTicTacToeBoard();
    expect(chooseTicTacToeMove(board)).toBe(12);
    expect(board.every(cell => cell === null)).toBe(true);
    expect(chooseTicTacToeMove(Array(25).fill('X'))).toBeNull();
  });

  it('leaves openings on easy difficulty and plays tactically on hard difficulty', () => {
    const easyBoard = createTicTacToeBoard();
    easyBoard[0] = 'O'; easyBoard[1] = 'O'; easyBoard[2] = 'O';
    expect(chooseTicTacToeMove(easyBoard, 'O', 1)).not.toBe(3);

    const hardBoard = createTicTacToeBoard();
    hardBoard[0] = 'X'; hardBoard[1] = 'X'; hardBoard[2] = 'X';
    expect(chooseTicTacToeMove(hardBoard, 'O', 'hard')).toBe(3);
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

  it('scales Connect Four computer strength across easy, medium, and hard', () => {
    // On easy, the computer does not block an immediate player threat
    const threat = createConnectFourBoard();
    for (let column = 0; column < 3; column += 1) threat[5][column] = 1;
    expect(chooseConnectFourMove(threat, 2, 'easy')).not.toBe(3);

    // On hard, the computer avoids dropping in a column that hands the player an immediate win above it
    const trap = createConnectFourBoard();
    // Player 1 has row 4 cols 0,1,2 ready if col 3 row 5 is filled
    trap[5][0] = 2; trap[5][1] = 2; trap[5][2] = 1;
    trap[4][0] = 1; trap[4][1] = 1; trap[4][2] = 1;
    expect(chooseConnectFourMove(trap, 2, 'hard')).not.toBe(3);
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

  it('scales Brick Breaker speed, paddle width, and multi-hit bricks on higher levels', () => {
    const level1 = getBrickBreakerLevelConfig(1);
    const level3 = getBrickBreakerLevelConfig(3);
    const level8 = getBrickBreakerLevelConfig(8);
    expect(level3.ballSpeed).toBeGreaterThan(level1.ballSpeed);
    expect(level3.paddleWidth).toBeLessThan(level1.paddleWidth);
    expect(level8.paddleWidth).toBeGreaterThanOrEqual(72);
    expect(level8.ballSpeed).toBeLessThanOrEqual(9.2);

    const level2Bricks = createBreakerBricks(2);
    expect(level2Bricks.length).toBe(35);
    expect(level2Bricks.some(brick => brick.hits === 2)).toBe(true);

    const toughBrick = { ...level2Bricks[0] };
    expect(hitBreakerBrick(toughBrick)).toBe(10);
    expect(toughBrick.alive).toBe(true);
    expect(toughBrick.hits).toBe(1);
    expect(hitBreakerBrick(toughBrick)).toBe(20);
    expect(toughBrick.alive).toBe(false);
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
