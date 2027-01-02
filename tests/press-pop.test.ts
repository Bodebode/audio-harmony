import { describe, expect, it } from 'bun:test';
import { createPressGame, movePressBumper, PRESS_BALL_CAP, PRESS_TARGETS, splitPressBall, stepPressGame } from '../src/lib/games/pressPop';
import { getArcadeNextLevel } from '../src/lib/games/shared';

describe('Majestic Press Pop', () => {
  it('allows every stage to be cleared in all three play styles', () => {
    for (const mode of ['press', 'split', 'zen'] as const) for (let level = 1; level <= 7; level++) {
      const game = createPressGame(level, mode);
      for (let tick = 0; tick < 4000 && game.status === 'playing'; tick++) {
        if (mode === 'split') {
          const ball = game.balls.filter(ball => ball.cooldown === 0).sort((a,b) => Math.hypot(a.x,a.y) - Math.hypot(b.x,b.y))[0];
          if (ball) movePressBumper(game, ball.x, ball.y);
        }
        stepPressGame(game, 0.04, Math.floor(tick / 50) % 2 === 0);
      }
      expect(game.status).toBe('won');
      expect(game.balls.length).toBeGreaterThanOrEqual(PRESS_TARGETS[level - 1]);
    }
  });
  it('has seven increasing targets and no eighth stage', () => {
    expect(PRESS_TARGETS).toHaveLength(7);
    expect(PRESS_TARGETS.every((n,i) => i === 0 || n > PRESS_TARGETS[i-1])).toBe(true);
    expect(createPressGame(99,'press').level).toBe(7);
    expect(getArcadeNextLevel(7,true)).toBeNull();
  });
  it('splits a fresh contact once, with a bounded moving population', () => {
    const game = createPressGame(7,'press');
    expect(splitPressBall(game,game.balls[0])).toBe(true);
    expect(splitPressBall(game,game.balls[0])).toBe(false);
    for (let i=0;i<300;i++) { game.balls[0].cooldown=0; splitPressBall(game,game.balls[0]); }
    expect(game.balls).toHaveLength(PRESS_BALL_CAP);
  });
  it('closes only while held in press mode and opens on release', () => {
    const game=createPressGame(1,'press');
    for(let i=0;i<20;i++)stepPressGame(game,0.04,true);
    expect(game.gap).toBeLessThan(100);
    const before=game.gap;stepPressGame(game,0.04,false);
    expect(game.gap).toBeGreaterThan(before);
  });
  it('splits at a bumper contact rather than a wall in Pop & Split', () => {
    const game=createPressGame(1,'split');
    movePressBumper(game,0,0);stepPressGame(game,0.01,false);
    expect(game.balls).toHaveLength(2);
    expect(Math.hypot(game.balls[0].x,game.balls[0].y)).toBeCloseTo(21);
  });
  it('keeps the bumper within the arena', () => {
    const game=createPressGame(1,'split');movePressBumper(game,900,-900);
    expect(Math.hypot(game.bumper.x,game.bumper.y)).toBeCloseTo(112);
  });
  it('automatically completes an achievable Zen target without hazards', () => {
    const game=createPressGame(1,'zen');
    for(let i=0;i<4000 && game.status==='playing';i++)stepPressGame(game,0.04,false);
    expect(game.status).toBe('won');expect(game.health).toBe(3);
  });
  it('wins on reaching a stage target and freezes finished rounds', () => {
    const game=createPressGame(2,'press');
    while(game.balls.length<PRESS_TARGETS[1]){game.balls[0].cooldown=0;splitPressBall(game,game.balls[0]);}
    stepPressGame(game,0.01,false);expect(game.status).toBe('won');
    const elapsed=game.elapsed;stepPressGame(game,0.04,true);expect(game.elapsed).toBe(elapsed);
  });
  it('offers failure rather than skipping a stage when time runs out', () => {
    const game=createPressGame(2,'press');game.elapsed=200;stepPressGame(game,0.04,false);
    expect(game.status).toBe('lost');expect(getArcadeNextLevel(game.level,false)).toBeNull();
  });
});
