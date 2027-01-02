import { clampArcadeLevel, Direction, DIRECTION_VECTORS, OPPOSITE_DIRECTION, Point } from "./shared";

export const SNAKE_SIZE = 18;
const START_ROW = 9;

export interface SnakeLevelConfig {
  level: number;
  tickMs: number;
  target: number;
  obstacles: Point[];
}

export interface SnakeGameState extends SnakeLevelConfig {
  snake: Point[];
  direction: Direction;
  queued: Direction[];
  food: Point;
  eaten: number;
  status: "playing" | "dead" | "level-clear";
}

const bar = (y: number, from: number, to: number): Point[] =>
  Array.from({ length: to - from + 1 }, (_, index) => ({ x: from + index, y }));
const column = (x: number, from: number, to: number): Point[] =>
  Array.from({ length: to - from + 1 }, (_, index) => ({ x, y: from + index }));

const OBSTACLE_STEPS: Point[][] = [
  [],
  [{ x: 4, y: 4 }, { x: 13, y: 4 }, { x: 4, y: 13 }, { x: 13, y: 13 }],
  [...bar(6, 7, 10), ...bar(12, 7, 10)],
  [...column(2, 6, 7), ...column(2, 11, 12), ...column(15, 6, 7), ...column(15, 11, 12)],
  [...bar(3, 8, 9), ...bar(15, 8, 9)],
  [{ x: 6, y: 6 }, { x: 11, y: 6 }, { x: 6, y: 12 }, { x: 11, y: 12 }],
  [{ x: 1, y: 1 }, { x: 16, y: 1 }, { x: 1, y: 16 }, { x: 16, y: 16 }, { x: 11, y: 2 }, { x: 6, y: 15 }],
];

export function getSnakeLevelConfig(level: number): SnakeLevelConfig {
  const safeLevel = clampArcadeLevel(level);
  return {
    level: safeLevel,
    tickMs: 200 - (safeLevel - 1) * 18,
    target: 4 + safeLevel,
    obstacles: OBSTACLE_STEPS.slice(0, safeLevel).flat(),
  };
}

const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

export function placeSnakeFood(snake: Point[], obstacles: Point[], rng: () => number): Point {
  const free: Point[] = [];
  for (let y = 0; y < SNAKE_SIZE; y += 1) {
    for (let x = 0; x < SNAKE_SIZE; x += 1) {
      const point = { x, y };
      if (!snake.some(part => samePoint(part, point)) && !obstacles.some(block => samePoint(block, point))) free.push(point);
    }
  }
  return free[Math.floor(rng() * free.length)] ?? snake[0];
}

export function createSnakeGame(level: number, rng: () => number = Math.random): SnakeGameState {
  const config = getSnakeLevelConfig(level);
  const snake = [{ x: 6, y: START_ROW }, { x: 5, y: START_ROW }, { x: 4, y: START_ROW }];
  return {
    ...config,
    snake,
    direction: "right",
    queued: [],
    food: placeSnakeFood(snake, config.obstacles, rng),
    eaten: 0,
    status: "playing",
  };
}

/** Queues a turn; reversing straight into the body is ignored. */
export function queueSnakeDirection(state: SnakeGameState, direction: Direction): boolean {
  const last = state.queued[state.queued.length - 1] ?? state.direction;
  if (direction === last || direction === OPPOSITE_DIRECTION[last] || state.queued.length >= 2) return false;
  state.queued.push(direction);
  return true;
}

export type SnakeStepResult = "moved" | "ate" | "dead" | "level-clear" | "idle";

export function stepSnake(state: SnakeGameState, rng: () => number = Math.random): SnakeStepResult {
  if (state.status !== "playing") return "idle";
  state.direction = state.queued.shift() ?? state.direction;
  const vector = DIRECTION_VECTORS[state.direction];
  const head = { x: state.snake[0].x + vector.x, y: state.snake[0].y + vector.y };
  const ate = samePoint(head, state.food);
  const body = ate ? state.snake : state.snake.slice(0, -1);
  const crashed = head.x < 0 || head.y < 0 || head.x >= SNAKE_SIZE || head.y >= SNAKE_SIZE
    || state.obstacles.some(block => samePoint(block, head))
    || body.some(part => samePoint(part, head));
  if (crashed) {
    state.status = "dead";
    return "dead";
  }
  state.snake.unshift(head);
  if (!ate) {
    state.snake.pop();
    return "moved";
  }
  state.eaten += 1;
  if (state.eaten >= state.target) {
    state.status = "level-clear";
    return "level-clear";
  }
  state.food = placeSnakeFood(state.snake, state.obstacles, rng);
  return "ate";
}
