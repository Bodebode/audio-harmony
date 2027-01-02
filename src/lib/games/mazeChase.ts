import {
  clampArcadeLevel,
  createSeededRandom,
  Direction,
  DIRECTIONS,
  DIRECTION_VECTORS,
  OPPOSITE_DIRECTION,
  Point,
} from "./shared";

export const MAZE_SIZE = 15;
export const MAZE_PLAYER_START: Point = { x: 1, y: 13 };
const CHASER_STARTS: Point[] = [{ x: 13, y: 1 }, { x: 7, y: 7 }, { x: 1, y: 1 }, { x: 13, y: 13 }];
const POWER_UP_SPOTS: Point[] = [{ x: 1, y: 7 }, { x: 13, y: 7 }, { x: 7, y: 1 }, { x: 7, y: 13 }];
const CHASERS_BY_LEVEL = [1, 2, 2, 3, 3, 4, 4];
const SPEED_BY_LEVEL = [0.5, 0.55, 0.62, 0.7, 0.76, 0.82, 0.88];
const FOCUS_BY_LEVEL = [0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 0.95];
const POWER_TICKS_BY_LEVEL = [50, 45, 40, 35, 30, 25, 20];

export interface MazeLevelConfig {
  level: number;
  chasers: number;
  chaserSpeed: number;
  chaserFocus: number;
  powerTicks: number;
}

export interface MazeActor extends Point { prevX: number; prevY: number; direction: Direction | null }
export interface MazeChaser extends MazeActor { home: Point; progress: number }

export interface MazeChaseState extends MazeLevelConfig {
  grid: number[][];
  /** 0 = empty, 1 = note, 2 = power-up */
  items: number[][];
  remaining: number;
  player: MazeActor & { wanted: Direction | null };
  chaserList: MazeChaser[];
  powerLeft: number;
  score: number;
  lives: number;
  status: "playing" | "caught" | "level-clear" | "over";
}

export function getMazeLevelConfig(level: number): MazeLevelConfig {
  const safeLevel = clampArcadeLevel(level);
  return {
    level: safeLevel,
    chasers: CHASERS_BY_LEVEL[safeLevel - 1],
    chaserSpeed: SPEED_BY_LEVEL[safeLevel - 1],
    chaserFocus: FOCUS_BY_LEVEL[safeLevel - 1],
    powerTicks: POWER_TICKS_BY_LEVEL[safeLevel - 1],
  };
}

const inside = (x: number, y: number) => x >= 1 && y >= 1 && x <= MAZE_SIZE - 2 && y <= MAZE_SIZE - 2;

/** Builds a different maze for each level: every path is connected and has no dead ends. */
export function createMazeGrid(level: number): number[][] {
  const safeLevel = clampArcadeLevel(level);
  const rng = createSeededRandom(1000 + safeLevel * 97);
  const grid = Array.from({ length: MAZE_SIZE }, () => Array<number>(MAZE_SIZE).fill(1));
  const vectors = DIRECTIONS.map(direction => DIRECTION_VECTORS[direction]);

  const stack: Point[] = [{ x: 1, y: 1 }];
  grid[1][1] = 0;
  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const options = vectors
      .map(vector => ({ x: current.x + vector.x * 2, y: current.y + vector.y * 2, wallX: current.x + vector.x, wallY: current.y + vector.y }))
      .filter(option => inside(option.x, option.y) && grid[option.y][option.x] === 1);
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const next = options[Math.floor(rng() * options.length)];
    grid[next.wallY][next.wallX] = 0;
    grid[next.y][next.x] = 0;
    stack.push({ x: next.x, y: next.y });
  }

  for (let y = 1; y < MAZE_SIZE; y += 2) {
    for (let x = 1; x < MAZE_SIZE; x += 2) {
      for (;;) {
        const open = vectors.filter(vector => grid[y + vector.y][x + vector.x] === 0).length;
        if (open >= 2) break;
        const closed = vectors.filter(vector => grid[y + vector.y][x + vector.x] === 1 && inside(x + vector.x * 2, y + vector.y * 2));
        if (closed.length === 0) break;
        const pick = closed[Math.floor(rng() * closed.length)];
        grid[y + pick.y][x + pick.x] = 0;
      }
    }
  }

  let extra = Math.max(2, 10 - safeLevel);
  for (let attempt = 0; attempt < 200 && extra > 0; attempt += 1) {
    const x = 1 + Math.floor(rng() * (MAZE_SIZE - 2));
    const y = 1 + Math.floor(rng() * (MAZE_SIZE - 2));
    if ((x + y) % 2 === 0 || grid[y][x] === 0) continue;
    grid[y][x] = 0;
    extra -= 1;
  }
  return grid;
}

function placeActor(point: Point): MazeActor {
  return { x: point.x, y: point.y, prevX: point.x, prevY: point.y, direction: null };
}

export function createMazeChase(level: number, score = 0, lives = 3): MazeChaseState {
  const config = getMazeLevelConfig(level);
  const grid = createMazeGrid(config.level);
  const items: number[][] = grid.map(row => row.map(cell => (cell === 0 ? 1 : 0)));
  POWER_UP_SPOTS.forEach(spot => { items[spot.y][spot.x] = 2; });
  items[MAZE_PLAYER_START.y][MAZE_PLAYER_START.x] = 0;
  return {
    ...config,
    grid,
    items,
    remaining: items.flat().filter(item => item > 0).length,
    player: { ...placeActor(MAZE_PLAYER_START), wanted: null },
    chaserList: CHASER_STARTS.slice(0, config.chasers).map(home => ({ ...placeActor(home), home, progress: 0 })),
    powerLeft: 0,
    score,
    lives,
    status: "playing",
  };
}

const canEnter = (state: MazeChaseState, x: number, y: number) => state.grid[y]?.[x] === 0;

function moveActor(actor: MazeActor, direction: Direction) {
  const vector = DIRECTION_VECTORS[direction];
  actor.x += vector.x;
  actor.y += vector.y;
  actor.direction = direction;
}

function resetPositions(state: MazeChaseState) {
  Object.assign(state.player, placeActor(MAZE_PLAYER_START), { wanted: null });
  state.chaserList.forEach(chaser => Object.assign(chaser, placeActor(chaser.home), { progress: 0 }));
  state.powerLeft = 0;
}

function chooseChaserDirection(state: MazeChaseState, chaser: MazeChaser, rng: () => number): Direction | null {
  const open = DIRECTIONS.filter(direction => {
    const vector = DIRECTION_VECTORS[direction];
    return canEnter(state, chaser.x + vector.x, chaser.y + vector.y);
  });
  if (open.length === 0) return null;
  const forward = open.filter(direction => !chaser.direction || direction !== OPPOSITE_DIRECTION[chaser.direction]);
  const options = forward.length > 0 ? forward : open;
  if (rng() >= state.chaserFocus) return options[Math.floor(rng() * options.length)];
  const fleeing = state.powerLeft > 0;
  const distance = (direction: Direction) => {
    const vector = DIRECTION_VECTORS[direction];
    return Math.abs(chaser.x + vector.x - state.player.x) + Math.abs(chaser.y + vector.y - state.player.y);
  };
  return options.reduce((best, direction) => {
    const better = fleeing ? distance(direction) > distance(best) : distance(direction) < distance(best);
    return better ? direction : best;
  }, options[0]);
}

function resolveContact(state: MazeChaseState, chaser: MazeChaser): boolean {
  const player = state.player;
  const sameTile = chaser.x === player.x && chaser.y === player.y;
  const crossed = chaser.x === player.prevX && chaser.y === player.prevY && chaser.prevX === player.x && chaser.prevY === player.y;
  if (!sameTile && !crossed) return false;
  if (state.powerLeft > 0) {
    Object.assign(chaser, placeActor(chaser.home), { progress: 0 });
    state.score += 200;
    return false;
  }
  state.lives -= 1;
  state.status = state.lives > 0 ? "caught" : "over";
  resetPositions(state);
  return true;
}

export function setMazeDirection(state: MazeChaseState, direction: Direction) {
  state.player.wanted = direction;
}

/** Advances the game by one beat: the listener moves, then each chaser gets its share of a move. */
export function stepMazeChase(state: MazeChaseState, rng: () => number = Math.random): MazeChaseState["status"] {
  if (state.status !== "playing") return state.status;
  const player = state.player;
  player.prevX = player.x;
  player.prevY = player.y;
  const tryDirection = (direction: Direction | null) => {
    if (!direction) return false;
    const vector = DIRECTION_VECTORS[direction];
    if (!canEnter(state, player.x + vector.x, player.y + vector.y)) return false;
    moveActor(player, direction);
    return true;
  };
  if (!tryDirection(player.wanted)) tryDirection(player.direction);

  const item = state.items[player.y][player.x];
  if (item > 0) {
    state.items[player.y][player.x] = 0;
    state.remaining -= 1;
    state.score += item === 2 ? 50 : 10;
    if (item === 2) state.powerLeft = state.powerTicks;
  }

  for (const chaser of state.chaserList) {
    chaser.prevX = chaser.x;
    chaser.prevY = chaser.y;
    if (resolveContact(state, chaser)) return state.status;
    chaser.progress += state.chaserSpeed * (state.powerLeft > 0 ? 0.6 : 1);
    if (chaser.progress >= 1) {
      chaser.progress -= 1;
      const direction = chooseChaserDirection(state, chaser, rng);
      if (direction) moveActor(chaser, direction);
      if (resolveContact(state, chaser)) return state.status;
    }
  }

  if (state.powerLeft > 0) state.powerLeft -= 1;
  if (state.remaining <= 0) state.status = "level-clear";
  return state.status;
}
