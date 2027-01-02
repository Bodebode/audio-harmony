import { describe, expect, it } from 'bun:test';
import { ARCADE_MAX_LEVEL, createSeededRandom, getArcadeNextLevel, getSwipeDirection } from '../src/lib/games/shared';
import { TIC_TAC_TOE_STAGES, chooseTicTacToeMove } from '../src/lib/games/ticTacToe';
import { chooseConnectFourMove, createConnectFourBoard } from '../src/lib/games/connectFour';
import { createSnakeGame, getSnakeLevelConfig, queueSnakeDirection, SNAKE_SIZE, stepSnake } from '../src/lib/games/snake';
import {
  BLOCK_COLUMNS, blockPieceCollides, clearBlockLines, createBlockBag, createBlockBoard, getBlockDropInterval,
  getBlockDropLevel, getBlockDropLineScore, lockBlockPiece, moveBlockPiece, rotateBlockPiece, spawnBlockPiece,
} from '../src/lib/games/blockDrop';
import {
  addTwenty48Tile, canMoveTwenty48, getTwenty48Level, hasWonTwenty48, moveTwenty48, slideTwenty48Line,
} from '../src/lib/games/twenty48';
import { countSudokuSolutions, createSudokuPuzzle, isSudokuSolved, SUDOKU_HOLES_BY_LEVEL } from '../src/lib/games/sudoku';
import { createMemoryDeck, getMemoryLevelConfig, isMemoryMatch } from '../src/lib/games/memoryMatch';
import {
  createMazeChase, createMazeGrid, getMazeLevelConfig, MAZE_PLAYER_START, MAZE_SIZE, setMazeDirection, stepMazeChase,
} from '../src/lib/games/mazeChase';

const LEVELS = [1, 2, 3, 4, 5, 6, 7];

describe('Seven arcade levels', () => {
  it('advances completed stages one level at a time', () => {
    for (const level of [1, 2, 3, 4, 5, 6]) expect(getArcadeNextLevel(level, true)).toBe(level + 1);
  });

  it('does not advance unfinished or failed stages', () => {
    for (const level of LEVELS) expect(getArcadeNextLevel(level, false)).toBeNull();
  });

  it('offers a final-level rematch instead of an eighth level', () => {
    expect(getArcadeNextLevel(7, true)).toBeNull();
  });
  it('caps every game at 7 levels', () => {
    expect(ARCADE_MAX_LEVEL).toBe(7);
    expect(getSnakeLevelConfig(12).level).toBe(7);
    expect(getMazeLevelConfig(12).level).toBe(7);
    expect(getMemoryLevelConfig(12).level).toBe(7);
    expect(getBlockDropLevel(999)).toBe(7);
    expect(getTwenty48Level(8192)).toBe(7);
    expect(SUDOKU_HOLES_BY_LEVEL).toHaveLength(7);
  });

  it('gives Four to Win seven strengths, from missing wins to tactical play', () => {
    const winAvailable = Array(25).fill(null);
    winAvailable[0] = 'O'; winAvailable[1] = 'O'; winAvailable[2] = 'O';
    expect(chooseTicTacToeMove(winAvailable, 'O', 1)).not.toBe(3);
    expect(chooseTicTacToeMove(winAvailable, 'O', 2)).toBe(3);
    const threat = Array(25).fill(null);
    threat[0] = 'X'; threat[1] = 'X'; threat[2] = 'X';
    expect(chooseTicTacToeMove(threat, 'O', 2)).not.toBe(3);
    LEVELS.slice(2).forEach(level => expect(chooseTicTacToeMove(threat, 'O', level)).toBe(3));
    expect(chooseTicTacToeMove(Array(25).fill(null), 'O', 7)).toBe(12);
  });

  it('gives Four to Win a new board twist on each of its seven levels', () => {
    expect(TIC_TAC_TOE_STAGES).toHaveLength(7);
    expect(TIC_TAC_TOE_STAGES.map(stage => stage.size)).toEqual([5, 5, 5, 5, 6, 6, 6]);
    expect(TIC_TAC_TOE_STAGES.filter(stage => stage.wild.length > 0).map(stage => stage.level)).toEqual([3, 6, 7]);
    expect(TIC_TAC_TOE_STAGES.filter(stage => stage.blocked.length > 0).map(stage => stage.level)).toEqual([4, 6, 7]);
    expect(TIC_TAC_TOE_STAGES.filter(stage => stage.fading).map(stage => stage.level)).toEqual([7]);
  });

  it('gives Connect Four seven strengths and always returns a legal column', () => {
    const win = createConnectFourBoard();
    for (let column = 0; column < 3; column += 1) win[5][column] = 2;
    expect(chooseConnectFourMove(win, 2, 1)).not.toBe(3);
    expect(chooseConnectFourMove(win, 2, 2)).toBe(3);
    const threat = createConnectFourBoard();
    for (let column = 0; column < 3; column += 1) threat[5][column] = 1;
    expect(chooseConnectFourMove(threat, 2, 2)).not.toBe(3);
    LEVELS.slice(2).forEach(level => expect(chooseConnectFourMove(threat, 2, level)).toBe(3));
    LEVELS.forEach(level => {
      const column = chooseConnectFourMove(createConnectFourBoard(), 2, level);
      expect(column).toBeGreaterThanOrEqual(0);
      expect(column).toBeLessThanOrEqual(6);
    });
  });
});

describe('Snake', () => {
  it('gets faster, longer, and more crowded on each level', () => {
    for (let level = 2; level <= 7; level += 1) {
      const previous = getSnakeLevelConfig(level - 1);
      const current = getSnakeLevelConfig(level);
      expect(current.tickMs).toBeLessThan(previous.tickMs);
      expect(current.target).toBeGreaterThan(previous.target);
      expect(current.obstacles.length).toBeGreaterThan(previous.obstacles.length);
      expect(current.obstacles.every(block => block.y !== 9)).toBe(true);
    }
  });

  it('grows when it collects a note and clears the level at the target', () => {
    const game = createSnakeGame(1, createSeededRandom(1));
    game.food = { x: 7, y: 9 };
    expect(stepSnake(game, createSeededRandom(2))).toBe('ate');
    expect(game.snake).toHaveLength(4);
    game.eaten = game.target - 1;
    game.food = { x: 8, y: 9 };
    expect(stepSnake(game)).toBe('level-clear');
  });

  it('ignores a reverse turn and ends the run at a wall or block', () => {
    const game = createSnakeGame(1, createSeededRandom(1));
    game.food = { x: 0, y: 0 };
    expect(queueSnakeDirection(game, 'left')).toBe(false);
    expect(queueSnakeDirection(game, 'up')).toBe(true);
    for (let step = 0; step < 9; step += 1) expect(stepSnake(game)).toBe('moved');
    expect(game.snake[0]).toEqual({ x: 6, y: 0 });
    expect(stepSnake(game)).toBe('dead');

    const blocked = createSnakeGame(2, createSeededRandom(1));
    blocked.snake = [{ x: 3, y: 4 }, { x: 2, y: 4 }, { x: 1, y: 4 }];
    expect(stepSnake(blocked)).toBe('dead');
    expect(SNAKE_SIZE).toBe(18);
  });
});

describe('Block Drop', () => {
  it('keeps blocks inside the board and turns them next to a wall', () => {
    const board = createBlockBoard();
    let piece = spawnBlockPiece(0);
    expect(blockPieceCollides(board, piece)).toBe(false);
    for (let step = 0; step < 10; step += 1) piece = moveBlockPiece(board, piece, -1, 0) ?? piece;
    expect(piece.x).toBe(0);
    expect(moveBlockPiece(board, piece, -1, 0)).toBeNull();
    const turned = rotateBlockPiece(board, piece);
    expect(turned).not.toBeNull();
    expect(blockPieceCollides(board, turned!)).toBe(false);
  });

  it('clears a completed row and drops the rows above it', () => {
    const board = createBlockBoard();
    for (let column = 0; column < BLOCK_COLUMNS; column += 1) board[19][column] = column < 4 ? 0 : 2;
    board[18][9] = 3;
    let piece = spawnBlockPiece(0);
    piece = { ...piece, x: 0 };
    for (let next = moveBlockPiece(board, piece, 0, 1); next; next = moveBlockPiece(board, piece, 0, 1)) piece = next;
    const result = clearBlockLines(lockBlockPiece(board, piece));
    expect(result.cleared).toBe(1);
    expect(result.board).toHaveLength(20);
    expect(result.board[19][9]).toBe(3);
    expect(result.board[19].slice(0, 9).every(cell => cell === 0)).toBe(true);
  });

  it('moves up a level every 6 rows, speeds up, and scores more on higher levels', () => {
    expect(getBlockDropLevel(0)).toBe(1);
    expect(getBlockDropLevel(5)).toBe(1);
    expect(getBlockDropLevel(6)).toBe(2);
    expect(getBlockDropLevel(36)).toBe(7);
    for (let level = 2; level <= 7; level += 1) expect(getBlockDropInterval(level)).toBeLessThan(getBlockDropInterval(level - 1));
    expect(getBlockDropLineScore(1, 1)).toBe(100);
    expect(getBlockDropLineScore(4, 3)).toBe(2400);
    expect([...createBlockBag(createSeededRandom(3))].sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});

describe('2048', () => {
  it('joins each pair once per slide', () => {
    expect(slideTwenty48Line([2, 2, 2, 2])).toEqual({ line: [4, 4, 0, 0], gained: 8 });
    expect(slideTwenty48Line([2, 0, 2, 4])).toEqual({ line: [4, 4, 0, 0], gained: 4 });
    expect(slideTwenty48Line([4, 2, 0, 0])).toEqual({ line: [4, 2, 0, 0], gained: 0 });
  });

  it('slides in all four directions and reports when nothing moved', () => {
    const board = [[2, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]];
    expect(moveTwenty48(board, 'left').board[0]).toEqual([4, 0, 0, 0]);
    expect(moveTwenty48(board, 'right').board[0]).toEqual([0, 0, 0, 4]);
    expect(moveTwenty48(board, 'down').board[3]).toEqual([4, 0, 0, 2]);
    expect(moveTwenty48(board, 'up').board[0]).toEqual([4, 0, 0, 2]);
    expect(moveTwenty48([[2, 4, 8, 16], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left').moved).toBe(false);
    expect(addTwenty48Tile(board, createSeededRandom(4)).flat().filter(Boolean)).toHaveLength(4);
  });

  it('sets a target for each of the 7 levels, ending at 4096', () => {
    expect(getTwenty48Level(4)).toBe(1);
    expect(getTwenty48Level(64)).toBe(2);
    expect(getTwenty48Level(1024)).toBe(6);
    expect(getTwenty48Level(2048)).toBe(7);
    expect(hasWonTwenty48(2048)).toBe(false);
    expect(hasWonTwenty48(4096)).toBe(true);
    expect(canMoveTwenty48([[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]])).toBe(false);
    expect(canMoveTwenty48([[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 4]])).toBe(true);
  });
});

describe('Sudoku', () => {
  it('makes a valid puzzle with exactly one answer on every level, with fewer starting numbers on harder levels', () => {
    let previousHoles = 0;
    LEVELS.forEach(level => {
      const { puzzle, solution } = createSudokuPuzzle(level, createSeededRandom(level * 11));
      expect(isSudokuSolved(solution)).toBe(true);
      expect(puzzle.every((value, index) => value === 0 || value === solution[index])).toBe(true);
      expect(countSudokuSolutions([...puzzle], 2)).toBe(1);
      const holes = puzzle.filter(value => value === 0).length;
      expect(holes).toBeGreaterThan(previousHoles);
      expect(holes).toBeLessThanOrEqual(SUDOKU_HOLES_BY_LEVEL[level - 1]);
      previousHoles = holes;
    });
  });

  it('rejects a grid with a repeated number', () => {
    const { solution } = createSudokuPuzzle(1, createSeededRandom(5));
    const broken = [...solution];
    broken[0] = broken[1];
    expect(isSudokuSolved(broken)).toBe(false);
  });
});

describe('Memory Match', () => {
  it('adds more pairs on each level and deals every symbol exactly twice', () => {
    let previous = 0;
    LEVELS.forEach(level => {
      const { pairs, columns } = getMemoryLevelConfig(level);
      expect(pairs).toBeGreaterThan(previous);
      previous = pairs;
      const deck = createMemoryDeck(level, createSeededRandom(level));
      expect(deck).toHaveLength(pairs * 2);
      expect(deck.length % columns).toBe(0);
      const counts = new Map<number, number>();
      deck.forEach(card => counts.set(card.symbol, (counts.get(card.symbol) ?? 0) + 1));
      expect(counts.size).toBe(pairs);
      expect([...counts.values()].every(count => count === 2)).toBe(true);
    });
  });

  it('matches two different cards with the same symbol only', () => {
    const deck = [{ id: 0, symbol: 3 }, { id: 1, symbol: 5 }, { id: 2, symbol: 3 }];
    expect(isMemoryMatch(deck, 0, 2)).toBe(true);
    expect(isMemoryMatch(deck, 0, 1)).toBe(false);
    expect(isMemoryMatch(deck, 0, 0)).toBe(false);
  });
});

describe('Maze Chase', () => {
  it('builds a different, fully reachable maze with no dead ends for each level', () => {
    const seen = new Set<string>();
    LEVELS.forEach(level => {
      const grid = createMazeGrid(level);
      seen.add(JSON.stringify(grid));
      const open = grid.flat().filter(cell => cell === 0).length;
      const visited = new Set<string>([`${MAZE_PLAYER_START.x},${MAZE_PLAYER_START.y}`]);
      const queue = [MAZE_PLAYER_START];
      while (queue.length) {
        const { x, y } = queue.shift()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const key = `${x + dx},${y + dy}`;
          if (grid[y + dy]?.[x + dx] === 0 && !visited.has(key)) {
            visited.add(key);
            queue.push({ x: x + dx, y: y + dy });
          }
        }
      }
      expect(visited.size).toBe(open);
      for (let y = 1; y < MAZE_SIZE - 1; y += 1) {
        for (let x = 1; x < MAZE_SIZE - 1; x += 1) {
          if (grid[y][x] !== 0) continue;
          const exits = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => grid[y + dy][x + dx] === 0).length;
          expect(exits).toBeGreaterThanOrEqual(2);
        }
      }
      expect(grid[0].every(cell => cell === 1) && grid[MAZE_SIZE - 1].every(cell => cell === 1)).toBe(true);
    });
    expect(seen.size).toBe(7);
  });

  it('adds chasers and speed and shortens power-ups as levels rise', () => {
    expect(getMazeLevelConfig(1).chasers).toBe(1);
    expect(getMazeLevelConfig(7).chasers).toBe(4);
    for (let level = 2; level <= 7; level += 1) {
      expect(getMazeLevelConfig(level).chaserSpeed).toBeGreaterThan(getMazeLevelConfig(level - 1).chaserSpeed);
      expect(getMazeLevelConfig(level).powerTicks).toBeLessThan(getMazeLevelConfig(level - 1).powerTicks);
      expect(getMazeLevelConfig(level).chasers).toBeGreaterThanOrEqual(getMazeLevelConfig(level - 1).chasers);
    }
  });

  it('scores notes, loses a life when caught, and sends a chaser home during a power-up', () => {
    const game = createMazeChase(1);
    const total = game.remaining;
    const exit = (['up', 'right', 'left', 'down'] as const).find(direction => {
      const [dx, dy] = direction === 'up' ? [0, -1] : direction === 'down' ? [0, 1] : direction === 'left' ? [-1, 0] : [1, 0];
      return game.grid[game.player.y + dy][game.player.x + dx] === 0;
    })!;
    game.chaserList = [];
    setMazeDirection(game, exit);
    stepMazeChase(game);
    expect(game.score).toBe(10);
    expect(game.remaining).toBe(total - 1);

    const caught = createMazeChase(1);
    Object.assign(caught.chaserList[0], { x: caught.player.x, y: caught.player.y });
    expect(stepMazeChase(caught)).toBe('caught');
    expect(caught.lives).toBe(2);
    expect(caught.player.x).toBe(MAZE_PLAYER_START.x);

    const powered = createMazeChase(1);
    powered.powerLeft = 10;
    Object.assign(powered.chaserList[0], { x: powered.player.x, y: powered.player.y });
    expect(stepMazeChase(powered)).toBe('playing');
    expect(powered.lives).toBe(3);
    expect(powered.score).toBe(200);
    expect(powered.chaserList[0].x).toBe(13);

    const last = createMazeChase(1, 0, 1);
    Object.assign(last.chaserList[0], { x: last.player.x, y: last.player.y });
    expect(stepMazeChase(last)).toBe('over');
  });

  it('can be completed: collecting the last note clears the level', () => {
    const game = createMazeChase(3);
    game.chaserList = [];
    game.items = game.items.map(row => row.map(() => 0));
    const [dx, dy] = game.grid[12][1] === 0 ? [0, -1] : [1, 0];
    game.items[13 + dy][1 + dx] = 1;
    game.remaining = 1;
    setMazeDirection(game, dy ? 'up' : 'right');
    expect(stepMazeChase(game)).toBe('level-clear');
  });

  it('reads swipes as directions', () => {
    expect(getSwipeDirection(40, 5)).toBe('right');
    expect(getSwipeDirection(-5, -40)).toBe('up');
    expect(getSwipeDirection(5, 5)).toBeNull();
  });
});
