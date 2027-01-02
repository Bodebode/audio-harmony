export const ARCADE_MAX_LEVEL = 7;

export type Direction = "up" | "down" | "left" | "right";
export interface Point { x: number; y: number }

export const DIRECTIONS: Direction[] = ["up", "down", "left", "right"];

export const DIRECTION_VECTORS: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function clampArcadeLevel(level: number): number {
  if (!Number.isFinite(level)) return 1;
  return Math.max(1, Math.min(ARCADE_MAX_LEVEL, Math.floor(level)));
}

/** Completed stages advance; the final stage offers a rematch, never level eight. */
export function getArcadeNextLevel(level: number, completed: boolean): number | null {
  const current = clampArcadeLevel(level);
  return completed && current < ARCADE_MAX_LEVEL ? current + 1 : null;
}

/** Small deterministic generator so levels and tests can be repeated exactly. */
export function createSeededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWith<T>(items: T[], rng: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function getSwipeDirection(dx: number, dy: number, threshold = 24): Direction | null {
  if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "right" : "left";
  return dy > 0 ? "down" : "up";
}

/** A small neutral zone prevents accidental moves while resting a thumb. */
export function getThumbstickInput(dx: number, dy: number, radius = 48): Point & { direction: Direction | null } {
  const distance = Math.hypot(dx, dy);
  const scale = distance > radius ? radius / distance : 1;
  return { x: dx * scale, y: dy * scale, direction: distance < 12 ? null : getSwipeDirection(dx, dy, 0) };
}

/** Block Drop repeats translation, but never spins a held-up block continuously. */
export function shouldRepeatThumbstick(direction: Direction | null, repeat: boolean, repeatUp = false): boolean {
  return repeat && direction !== null && (repeatUp || direction !== "up");
}
