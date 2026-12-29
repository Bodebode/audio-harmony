export const BRICK_BREAKER_WIDTH = 640;
export const BRICK_BREAKER_HEIGHT = 420;

export interface BreakerBrick {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  alive: boolean;
  row: number;
  hits: number;
  maxHits: number;
}

export interface BrickBreakerLevelConfig {
  level: number;
  ballSpeed: number;
  paddleWidth: number;
  rows: number;
}

export function getBrickBreakerLevelConfig(level: number): BrickBreakerLevelConfig {
  const safeLevel = Math.max(1, Math.floor(level));
  return {
    level: safeLevel,
    ballSpeed: Number(Math.min(9.2, 6.4 + (safeLevel - 1) * 0.55).toFixed(2)),
    paddleWidth: Math.max(72, 112 - (safeLevel - 1) * 8),
    rows: Math.min(6, 4 + Math.floor(safeLevel / 2)),
  };
}

function getBrickHitsForLevel(level: number, row: number, column: number): number {
  if (level <= 1) return 1;
  if (level === 2) return row === 0 ? 2 : 1;
  if (level === 3) return row === 0 || (row === 1 && column % 2 === 0) ? 2 : 1;
  if (row === 0) return 3;
  if (row <= 2 && (row + column) % 2 === 0) return 2;
  return 1;
}

export function createBreakerBricks(level = 1): BreakerBrick[] {
  const config = getBrickBreakerLevelConfig(level);
  const columns = 7;
  const rows = config.rows;
  const gap = 10;
  const side = 34;
  const width = (BRICK_BREAKER_WIDTH - side * 2 - gap * (columns - 1)) / columns;
  return Array.from({ length: rows * columns }, (_, id) => {
    const row = Math.floor(id / columns);
    const column = id % columns;
    const maxHits = getBrickHitsForLevel(config.level, row, column);
    return {
      id,
      row,
      x: side + column * (width + gap),
      y: 44 + row * 32,
      width,
      height: 22,
      alive: true,
      hits: maxHits,
      maxHits,
    };
  });
}

export function hitBreakerBrick(brick: BreakerBrick): number {
  if (!brick.alive) return 0;
  brick.hits = Math.max(0, brick.hits - 1);
  if (brick.hits === 0) {
    brick.alive = false;
    return brick.maxHits > 1 ? 20 : 10;
  }
  return 10;
}

export function getPaddleBounceVelocity(offset: number, speed = 6.4) {
  const clamped = Math.max(-1, Math.min(1, offset));
  const angle = clamped * Math.PI / 3;
  return {
    x: Math.sin(angle) * speed,
    y: -Math.cos(angle) * speed,
  };
}

export function circleTouchesRect(
  circle: { x: number; y: number; radius: number },
  rect: { x: number; y: number; width: number; height: number },
): boolean {
  const nearestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - nearestX;
  const dy = circle.y - nearestY;
  return dx * dx + dy * dy <= circle.radius * circle.radius;
}
