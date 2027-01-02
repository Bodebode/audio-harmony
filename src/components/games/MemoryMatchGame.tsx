import { useEffect, useState } from "react";
import {
  AudioLines, Disc3, Drum, Flame, Guitar, Headphones, Heart, Mic, Moon, Music, Piano, Radio, RotateCcw, Speaker, Star, Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ARCADE_MAX_LEVEL } from "@/lib/games/shared";
import { createMemoryDeck, getMemoryLevelConfig, isMemoryMatch } from "@/lib/games/memoryMatch";
import { playArcadeHaptic } from "@/lib/games/haptics";
import { CompletedLevelControls, GameStats, LevelPicker } from "./GameControls";

const SYMBOLS = [
  { icon: Music, name: "Music note" }, { icon: Mic, name: "Microphone" }, { icon: Headphones, name: "Headphones" },
  { icon: Guitar, name: "Guitar" }, { icon: Drum, name: "Drum" }, { icon: Piano, name: "Piano" },
  { icon: Radio, name: "Radio" }, { icon: Disc3, name: "Record" }, { icon: Speaker, name: "Speaker" },
  { icon: AudioLines, name: "Sound wave" }, { icon: Star, name: "Star" }, { icon: Heart, name: "Heart" },
  { icon: Sun, name: "Sun" }, { icon: Moon, name: "Moon" }, { icon: Flame, name: "Flame" },
];
const COLUMN_CLASSES: Record<number, string> = { 3: "grid-cols-3 max-w-[300px]", 4: "grid-cols-4 max-w-[380px]", 5: "grid-cols-5 max-w-[440px]", 6: "grid-cols-6 max-w-[480px]" };

export const MemoryMatchGame = () => {
  const [level, setLevel] = useState(1);
  const [deck, setDeck] = useState(() => createMemoryDeck(1));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const { pairs, columns } = getMemoryLevelConfig(level);
  const done = matched.length === deck.length;

  useEffect(() => {
    if (open.length !== 2) return;
    const [first, second] = open;
    if (isMemoryMatch(deck, first, second)) {
      playArcadeHaptic(matched.length + 2 === deck.length ? "success" : "tick");
      setMatched(current => [...current, first, second]);
      setOpen([]);
      return;
    }
    const timer = window.setTimeout(() => setOpen([]), 850);
    return () => window.clearTimeout(timer);
  }, [open, deck, matched.length]);

  const load = (nextLevel: number) => {
    setLevel(nextLevel);
    setDeck(createMemoryDeck(nextLevel));
    setOpen([]);
    setMatched([]);
    setMoves(0);
  };

  const flip = (index: number) => {
    if (open.length >= 2 || open.includes(index) || matched.includes(index)) return;
    if (open.length === 1) setMoves(current => current + 1);
    setOpen(current => [...current, index]);
  };

  const statusText = done
    ? (level >= ARCADE_MAX_LEVEL ? `All ${pairs} pairs found — you finished the hardest level!` : `All ${pairs} pairs found in ${moves} moves! Ready for Level ${level + 1}.`)
    : "Turn over two cards to find a matching pair.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LevelPicker level={level} onChange={load} label="Memory Match level" />
        <GameStats items={[{ label: "Level", value: `${level}/${ARCADE_MAX_LEVEL}` }, { label: "Pairs", value: `${matched.length / 2}/${pairs}` }, { label: "Moves", value: moves }]} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">{statusText}</p>
        {!done && <Button variant="outline" size="sm" onClick={() => load(level)} className="shrink-0"><RotateCcw className="h-4 w-4" /> Shuffle</Button>}
      </div>
      {done && <CompletedLevelControls level={level} onNext={load} onReplay={() => load(level)} />}
      <div className={`mx-auto grid w-full gap-2 ${COLUMN_CLASSES[columns]}`} aria-label="Memory Match cards">
        {deck.map((card, index) => {
          const isMatched = matched.includes(index);
          const faceUp = isMatched || open.includes(index);
          const symbol = SYMBOLS[card.symbol];
          const Icon = symbol.icon;
          return (
            <button
              key={card.id}
              type="button"
              aria-label={faceUp ? `Card ${index + 1}: ${symbol.name}${isMatched ? ", matched" : ""}` : `Card ${index + 1}, face down`}
              disabled={faceUp}
              onClick={() => flip(index)}
              className={`flex aspect-square touch-manipulation items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default ${
                isMatched ? "border-primary bg-primary/20 text-primary"
                  : faceUp ? "border-premium-gold bg-secondary text-premium-gold"
                  : "border-border bg-secondary text-muted-foreground/40 hover:border-primary"
              }`}
            >
              {faceUp ? <Icon className="h-1/2 w-1/2" /> : <Music className="h-1/3 w-1/3" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground">Higher levels add more cards. No sound effects.</p>
    </div>
  );
};
