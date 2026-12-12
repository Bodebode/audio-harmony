import { expect, it } from 'bun:test';
import { getActiveLyricIndex, getIgbagboMiActiveIndex, getIrorunActiveIndex, igbagboMiCues, irorunCues } from '../src/lib/lyrics';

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

it('preserves all 33 captured Irorun timings exactly', () => {
  const times = [13.5, 18.8, 23.8, 28.8, 33.2, 37.8, 42.6, 47.5, 52.2, 56.6, 61.8, 66.5, 71.2, 75.8, 80.6, 85.6, 94.9, 99.8, 104.5, 109.3, 114.4, 119.3, 124.8, 129.1, 132.9, 137.6, 142.3, 147, 151.8, 156.6, 161.3, 166.1, 179.1];
  expect(irorunCues.map(cue => cue.time)).toEqual(times);
  times.forEach((time, index) => {
    expect(getActiveLyricIndex(irorunCues, time)).toBe(index);
    expect(getActiveLyricIndex(irorunCues, time - 0.01)).toBe(index - 1);
  });
  expect(irorunCues[0].text).toBe("I'm tired, are you tired");
  expect(irorunCues[16].text).toBe('(Interlude)');
  expect(irorunCues[32].text).toBe("Yio r'orun funmi (amin atiwo naa o)");
  expect(getActiveLyricIndex(irorunCues, 0)).toBe(-1);
  expect(getActiveLyricIndex(irorunCues, 179.2)).toBe(32);
  expect(getActiveLyricIndex(irorunCues, 13.5)).toBe(0);
});

it('advances Irorun by one line as requested, including after backward seeks, without inventing intro cues', () => {
  irorunCues.forEach((cue, index) => {
    expect(getIrorunActiveIndex(cue.time)).toBe(Math.min(index + 1, 32));
  });
  expect(getIrorunActiveIndex(94.95)).toBe(17);
  expect(getIrorunActiveIndex(179.2)).toBe(32);
  expect(getIrorunActiveIndex(18.9)).toBe(2);
  expect(getIrorunActiveIndex(13.49)).toBe(-1);
  expect(getIrorunActiveIndex(0)).toBe(-1);
});