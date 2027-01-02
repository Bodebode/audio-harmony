import { describe, expect, it } from 'bun:test';
import { getThumbstickInput, shouldRepeatThumbstick } from '../src/lib/games/shared';

describe('Thumbstick movement', () => {
  it('repeats bumper steering in all four directions, including up', () => {
    for (const direction of ['left', 'right', 'up', 'down'] as const) expect(shouldRepeatThumbstick(direction, true, true)).toBe(true);
    expect(shouldRepeatThumbstick(null, true, true)).toBe(false);
  });
  it('keeps a resting thumb neutral', () => {
    expect(getThumbstickInput(0, 0).direction).toBeNull();
    expect(getThumbstickInput(7, 7).direction).toBeNull();
  });
  it('selects all four directions while sliding without release', () => {
    expect([[40, 0], [0, 40], [-40, 0], [0, -40]].map(([x, y]) => getThumbstickInput(x, y).direction)).toEqual(['right', 'down', 'left', 'up']);
  });
  it('clamps the knob to the pad even when dragging outside it', () => {
    const input = getThumbstickInput(300, -400);
    expect(Math.hypot(input.x, input.y)).toBeCloseTo(48);
    expect(input.direction).toBe('up');
  });
  it('chooses the dominant direction on diagonals', () => {
    expect(getThumbstickInput(40, 20).direction).toBe('right');
    expect(getThumbstickInput(-20, -40).direction).toBe('up');
  });
  it('repeats Block Drop movement but never repeats rotation or neutral', () => {
    for (const direction of ['left', 'right', 'down'] as const) expect(shouldRepeatThumbstick(direction, true)).toBe(true);
    expect(shouldRepeatThumbstick('up', true)).toBe(false);
    expect(shouldRepeatThumbstick(null, true)).toBe(false);
  });
  it('does not repeat 2048 moves or continuous steering commands', () => {
    for (const direction of ['left', 'right', 'up', 'down'] as const) expect(shouldRepeatThumbstick(direction, false)).toBe(false);
  });
});
