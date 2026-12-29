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
}

export function createBreakerBricks(): BreakerBrick[] {
  const columns = 7;
  const rows = 4;
  const gap = 10;
  const side = 34;
  const width = (BRICK_BREAKER_WIDTH - side * 2 - gap * (columns - 1)) / columns;
  return Array.from({ length: rows * columns }, (_, id) => {
    const row = Math.floor(id / columns);
    const column = id % columns;
    return {
      id,
      row,
      x: side + column * (width + gap),
      y: 44 + row * 34,
      width,
      height: 22,
      alive: true,
    };
  });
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
