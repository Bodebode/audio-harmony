import { beforeEach, describe, expect, it, mock } from 'bun:test';
import {
  getArcadeHapticsSettings,
  isArcadeVibrationSupported,
  playArcadeHaptic,
  saveArcadeHapticsSettings,
} from '../src/lib/games/haptics';

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => { values.set(key, value); },
};
Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
const vibrate = mock((_pattern: number | number[]) => true);
Object.defineProperty(globalThis.navigator, 'vibrate', { value: vibrate, configurable: true });

const enable = (strength: 'gentle' | 'strong') => saveArcadeHapticsSettings({ enabled: true, strength });

describe('Arcade vibrations', () => {
  beforeEach(() => {
    values.clear();
    vibrate.mockClear();
  });

  it('starts off and never vibrates while disabled', () => {
    expect(getArcadeHapticsSettings()).toEqual({ enabled: false, strength: 'gentle' });
    expect(playArcadeHaptic('tick')).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it('remembers the enabled state and strength on this device', () => {
    enable('strong');
    expect(getArcadeHapticsSettings()).toEqual({ enabled: true, strength: 'strong' });
    expect(isArcadeVibrationSupported()).toBe(true);
  });

  it('uses a light tick for gentle actions', () => {
    enable('gentle');
    expect(playArcadeHaptic('tick')).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(12);
  });

  it('uses a stronger bump for impacts', () => {
    enable('strong');
    expect(playArcadeHaptic('bump')).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(50);
  });

  it('uses a celebration pattern for wins and level completion', () => {
    enable('gentle');
    expect(playArcadeHaptic('success')).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([20, 40, 20, 40, 45]);
  });

  it('uses a double pulse for losses and throttles immediate repeats', () => {
    enable('gentle');
    expect(playArcadeHaptic('loss')).toBe(true);
    expect(playArcadeHaptic('loss')).toBe(false);
    expect(vibrate).toHaveBeenCalledTimes(1);
    expect(vibrate).toHaveBeenCalledWith([30, 50, 30]);
  });
});
