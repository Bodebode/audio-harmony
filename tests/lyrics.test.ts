import { expect, it } from 'bun:test';
import { getActiveLyricIndex, getIgbagboMiActiveIndex, igbagboMiCues } from '../src/lib/lyrics';

it('highlights each Igbagbo mi line at the owner-supplied time', () => {
  const times = [29.7, 34.6, 39.5, 43.8, 49.5, 54.6, 59.5, 73.9, 79.1, 83.5, 89, 93.9, 99, 104.1, 108.8, 114.2, 133.6, 138.5, 143.4, 148.5, 153.4, 158.4, 163.4, 168.3, 172.5, 178, 183.2, 188, 193.2];
  expect(igbagboMiCues.map(cue => cue.time)).toEqual(times);
  times.forEach((time, index) => {
    expect(getActiveLyricIndex(igbagboMiCues, time)).toBe(index);
    expect(getActiveLyricIndex(igbagboMiCues, time - 0.01)).toBe(index - 1);
  });
  expect(igbagboMiCues[16].text).toBe('[instrumental solo interlude & drumset break]');
  expect(igbagboMiCues[28].text).toBe("Ogo ni f'orukọ re");
});

it('clears highlighting in the intro and recalculates after forward or backward seeks', () => {
  expect(getActiveLyricIndex(igbagboMiCues, 0)).toBe(-1);
  expect(getActiveLyricIndex(igbagboMiCues, 193.2)).toBe(28);
  expect(getActiveLyricIndex(igbagboMiCues, 34.6)).toBe(1);
  expect(getActiveLyricIndex(igbagboMiCues, 10)).toBe(-1);
});

it('advances Igbagbo mi by one line as requested without advancing other songs or inventing intro cues', () => {
  expect(getIgbagboMiActiveIndex(29.7)).toBe(1);
  expect(getIgbagboMiActiveIndex(34.6)).toBe(2);
  expect(getIgbagboMiActiveIndex(133.6)).toBe(17);
  expect(getIgbagboMiActiveIndex(193.2)).toBe(28);
  expect(getIgbagboMiActiveIndex(34.6)).toBe(2);
  expect(getIgbagboMiActiveIndex(0)).toBe(-1);
  expect(getActiveLyricIndex([{time: 5, text: 'Other song'}], 5)).toBe(0);
});