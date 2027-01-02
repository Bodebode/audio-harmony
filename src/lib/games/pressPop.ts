import { clampArcadeLevel } from './shared';

export type PressMode = 'press' | 'split' | 'zen';
export const PRESS_TARGETS = [12, 22, 36, 56, 82, 116, 160];
export const PRESS_BALL_CAP = 180;
export interface PressBall { id: number; x: number; y: number; vx: number; vy: number; cooldown: number }
export interface PressGame {
  level: number; mode: PressMode; balls: PressBall[]; nextId: number; elapsed: number;
  gap: number; health: number; bumper: { x: number; y: number }; status: 'playing' | 'won' | 'lost';
}
export function createPressGame(level: number, mode: PressMode, angle = 35): PressGame {
  const radians = angle * Math.PI / 180;
  return { level: clampArcadeLevel(level), mode, balls: [{ id: 0, x: 0, y: 0, vx: Math.cos(radians) * 90, vy: Math.sin(radians) * 90, cooldown: 0 }], nextId: 1, elapsed: 0, gap: 135, health: 3, bumper: { x: 0, y: 70 }, status: 'playing' };
}
export function movePressBumper(game: PressGame, x: number, y: number) {
  const distance = Math.hypot(x, y);
  const scale = distance > 112 ? 112 / distance : 1;
  game.bumper = { x: x * scale, y: y * scale };
}
/** Split only on a fresh contact. Bound the moving population for phone performance. */
export function splitPressBall(game: PressGame, ball: PressBall) {
  if (ball.cooldown > 0 || game.balls.length >= PRESS_BALL_CAP) return false;
  ball.cooldown = 0.75;
  game.balls.push({ ...ball, id: game.nextId++, vx: -ball.vy || 55, vy: ball.vx || 55 });
  return true;
}
export function stepPressGame(game: PressGame, seconds: number, pressing: boolean, speed = 1) {
  if (game.status !== 'playing') return;
  const dt = Math.max(0, Math.min(seconds, 0.04));
  game.elapsed += dt;
  const auto = game.mode !== 'press';
  const closed = auto ? Math.sin(game.elapsed * (1.5 + game.level * 0.12) * speed) > 0 : pressing;
  const targetGap = closed ? 20 : 135;
  game.gap += Math.sign(targetGap - game.gap) * Math.min(Math.abs(targetGap - game.gap), dt * (85 + game.level * 10));
  const pending = [...game.balls];
  for (const ball of pending) {
    ball.cooldown = Math.max(0, ball.cooldown - dt);
    ball.x += ball.vx * dt * speed; ball.y += ball.vy * dt * speed;
    const distance = Math.hypot(ball.x, ball.y);
    if (distance > 137) {
      const nx = ball.x / distance, ny = ball.y / distance;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot > 0) { ball.vx -= 2 * dot * nx; ball.vy -= 2 * dot * ny; }
      ball.x = nx * 137; ball.y = ny * 137;
    }
    // Two short walls form a press inside the circular arena.
    if (Math.abs(ball.y) < 75 && Math.abs(ball.x) >= game.gap - 4) {
      const side = Math.sign(ball.x) || 1;
      ball.x = side * (game.gap - 4);
      ball.vx = -side * Math.max(60, Math.abs(ball.vx));
      if (game.mode !== 'split' && closed) splitPressBall(game, ball);
    }
    if (game.mode === 'split') {
      const dx = ball.x - game.bumper.x, dy = ball.y - game.bumper.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 20) {
        const nx = distance > 0 ? dx / distance : 1, ny = distance > 0 ? dy / distance : 0;
        ball.x = game.bumper.x + nx * 21; ball.y = game.bumper.y + ny * 21;
        ball.vx = nx * 100; ball.vy = ny * 100;
        splitPressBall(game, ball);
      }
    }
    // Moving red hazard on higher interactive stages consumes one ball/life.
    if (game.level >= 3 && game.mode !== 'zen') {
      const hx = Math.cos(game.elapsed * 0.7) * 100, hy = Math.sin(game.elapsed * 0.7) * 100;
      if (Math.hypot(ball.x - hx, ball.y - hy) < 11 && ball.cooldown === 0) {
        if (game.balls.length > 1) game.balls = game.balls.filter(item => item.id !== ball.id);
        else { game.health -= 1; ball.cooldown = 1.5; }
      }
    }
  }
  if (game.balls.length >= PRESS_TARGETS[game.level - 1]) game.status = 'won';
  else if (game.health <= 0 || game.elapsed >= 150 - game.level * 8) game.status = 'lost';
}
