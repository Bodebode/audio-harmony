export interface LyricCue { time: number; text: string }

// Owner-supplied words and cue times for song 13.
export const igbagboMiLyrics = [
  "Igbagbo mi nwo iwọ Eledumare,",
  "Odọ agutan Olọrun",
  "Jesu Kristi ti we gbogbo ese mi nu",
  "L'ori igi, agbelebu",
  "Ogo Iyin ọla ni fun ọ Oluwa",
  "Oba to wa lati ku fun araye",
  "Igbala de funwa t'ori agbelebu",
  "Ogo ni f'oruko re",
  "Isegun de fun gbogbo eni to gbagbọ",
  "To si deni atunbi",
  "Jesu ti Segun gbogbo ipa satani",
  "Awa ju Asegun lọ",
  "Ogo Iyin ọla ni fun ọ Oluwa",
  "Oba to wa lati ku fun araye",
  "Igbala de funwa t'ori agbelebu",
  "Ogo ni f'oruko re",
  "[instrumental solo interlude & drumset break]",
  "Alare wa onirobinuje mabọ",
  "Ewa m'omi iye na",
  "Oluwa fun wa ni isimi Re",
  "Ayo Re yoo mu wa yọ",
  "Ogo Iyin ọla ni fun ọ Oluwa",
  "ọba to wa lati ku fun araye",
  "Igbala de funwa t'ori agbelebu",
  "Ogo ni f'orukọ re",
  "Ogo Iyin ọla ni fun ọ Oluwa",
  "ọba to wa lati ku fun araye",
  "Igbala de funwa t'ori agbelebu",
  "Ogo ni f'orukọ re",
];

export const igbagboMiCues: LyricCue[] = [29.7, 34.6, 39.5, 43.8, 49.5, 54.6, 59.5, 73.9, 79.1, 83.5, 89, 93.9, 99, 104.1, 108.8, 114.2, 133.6, 138.5, 143.4, 148.5, 153.4, 158.4, 163.4, 168.3, 172.5, 178, 183.2, 188, 193.2].map((time, index) => ({ time, text: igbagboMiLyrics[index] }));

// Derive from live playback time so backward seeks and the intro reset correctly.
export function getActiveLyricIndex(cues: LyricCue[], currentTime: number): number {
  for (let index = cues.length - 1; index >= 0; index--) {
    if (currentTime >= cues[index].time) return index;
  }
  return -1;
}

// Owner confirmed song 13's captured taps lag the singing by one lyric line.
// Keep the original timestamps intact and advance only this song's display.
export function getIgbagboMiActiveIndex(currentTime: number): number {
  const capturedIndex = getActiveLyricIndex(igbagboMiCues, currentTime);
  return capturedIndex < 0 ? -1 : Math.min(capturedIndex + 1, igbagboMiCues.length - 1);
}
