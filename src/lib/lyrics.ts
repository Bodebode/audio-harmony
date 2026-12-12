export interface LyricCue { time: number; text: string }

// Exact words and line-start times supplied by the owner for song 12.
export const irorunCues: LyricCue[] = [
  { time: 13.5, text: "I'm tired, are you tired" },
  { time: 18.8, text: "Never let a situation kill your fire" },
  { time: 23.8, text: "Stay inspired, what's your inspiration" },
  { time: 28.8, text: "It's all inside of you, you're your own motivation" },
  { time: 33.2, text: "Apa lara o, ebi le dani" },
  { time: 37.8, text: "No matter condition, ola nbo wa dun gan ni" },
  { time: 42.6, text: "Padi mi stay on Motion, maa lo moto pinpin" },
  { time: 47.5, text: "T'ori'le aye t'awa yi o ba'kan meji kan ni" },
  { time: 52.2, text: "Yio r'orun funmi" },
  { time: 56.6, text: "Yio r'orun funmi" },
  { time: 61.8, text: "Ni'rin ajo mi, irorun l'obade" },
  { time: 66.5, text: "Yio r'orun funmi (amin atiwo naa o)" },
  { time: 71.2, text: "Yio r'orun funmi" },
  { time: 75.8, text: "Yio r'orun funmi" },
  { time: 80.6, text: "Ni'rin ajo mi, irorun l'obade" },
  { time: 85.6, text: "Yio r'orun funmi (amin atiwo naa o)" },
  { time: 94.9, text: "(Interlude)" },
  { time: 99.8, text: "Wake up soldier, time for battle" },
  { time: 104.5, text: "I know it seems like they keep coming, don't get rattled" },
  { time: 109.3, text: "Eyes on future, see the bigger picture" },
  { time: 114.4, text: "I know it's hard sometimes but don't fret it gets easier" },
  { time: 119.3, text: "Irorun igi ni Irorun eye" },
  { time: 124.8, text: "Ayo mbe l'ona oju l'o le pesi o" },
  { time: 129.1, text: "So don't worry, cause you'll smile" },
  { time: 132.9, text: "In time you'll smile (for sure)" },
  { time: 137.6, text: "Yio r'orun funmi" },
  { time: 142.3, text: "Yio r'orun funmi" },
  { time: 147, text: "Ni'rin ajo mi, irorun l'obade" },
  { time: 151.8, text: "Yio rorun funmi (amin atiwo naa o)" },
  { time: 156.6, text: "Yio r'orun funmi" },
  { time: 161.3, text: "Yio r'orun funmi" },
  { time: 166.1, text: "Nirin ajo mi, irorun l'obade" },
  { time: 179.1, text: "Yio r'orun funmi (amin atiwo naa o)" },
];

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

// Owner confirmed these songs' captured taps lag the singing by one lyric line.
// Keep the original timestamps intact and correct each song's display only.
export function getIrorunActiveIndex(currentTime: number): number {
  const capturedIndex = getActiveLyricIndex(irorunCues, currentTime);
  return capturedIndex < 0 ? -1 : Math.min(capturedIndex + 1, irorunCues.length - 1);
}

export function getIgbagboMiActiveIndex(currentTime: number): number {
  const capturedIndex = getActiveLyricIndex(igbagboMiCues, currentTime);
  return capturedIndex < 0 ? -1 : Math.min(capturedIndex + 1, igbagboMiCues.length - 1);
}
