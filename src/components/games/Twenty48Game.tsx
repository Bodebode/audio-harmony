import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ARCADE_MAX_LEVEL, Direction, getSwipeDirection } from "@/lib/games/shared";
import {
  addTwenty48Tile,
  canMoveTwenty48,
  createTwenty48Board,
  getTwenty48Level,
  getTwenty48MaxTile,
  hasWonTwenty48,
  moveTwenty48,
  TWENTY48_TARGETS,
} from "@/lib/games/twenty48";
import { MovementControls, GameStats, getKeyDirection } from "./GameControls";

export const Twenty48Game = () => {
  const [board, setBoard] = useState(() => createTwenty48Board());
  const [score, setScore] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const maxTile = getTwenty48MaxTile(board);
  const level = getTwenty48Level(maxTile);
  const won = hasWonTwenty48(maxTile);
  const stuck = !canMoveTwenty48(board);

  const move = (direction: Direction) => {
    if (stuck) return;
    const result = moveTwenty48(board, direction);
    if (!result.moved) return;
    setBoard(addTwenty48Tile(result.board));
    setScore(current => current + result.gained);
  };

  const reset = () => {
    setBoard(createTwenty48Board());
    setScore(0);
  };

  const statusText = stuck ? `No moves left — you reached Level ${level}.`
    : won ? "You made 4096 and finished all 7 levels! Keep going if you like."
    : `Level ${level}: join matching tiles to make ${TWENTY48_TARGETS[level - 1]}.`;

  return (
    <div
      tabIndex={0}
      className="space-y-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onKeyDown={event => {
        const direction = getKeyDirection(event.key);
        if (direction) {
          event.preventDefault();
          move(direction);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground" aria-live="polite">{statusText}</p>
        <GameStats items={[{ label: "Level", value: `${level}/${ARCADE_MAX_LEVEL}` }, { label: "Best tile", value: maxTile }, { label: "Score", value: score }]} />
      </div>
      <div
        className="mx-auto grid w-full max-w-[360px] grid-cols-4 gap-2 rounded-2xl border border-border bg-secondary p-2"
        role="grid"
        aria-label="2048 board. Swipe or use the arrow keys to slide the tiles."
        style={{ touchAction: "none" }}
        onPointerDown={event => { swipeStart.current = { x: event.clientX, y: event.clientY }; }}
        onPointerUp={event => {
          const from = swipeStart.current;
          swipeStart.current = null;
          if (!from) return;
          const direction = getSwipeDirection(event.clientX - from.x, event.clientY - from.y);
          if (direction) move(direction);
        }}
      >
        {board.flat().map((value, index) => {
          const step = value ? Math.log2(value) : 0;
          return (
            <div
              key={index}
              role="gridcell"
              aria-label={value ? String(value) : "empty"}
              className={`flex aspect-square select-none items-center justify-center rounded-xl font-bold ${value >= 1024 ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"} ${step >= 7 ? "text-premium-gold-foreground" : "text-foreground"}`}
              style={{
                backgroundColor: value === 0 ? "hsl(var(--background))"
                  : step >= 7 ? `hsl(var(--premium-gold) / ${Math.min(1, 0.55 + (step - 7) * 0.09)})`
                  : `hsl(var(--primary) / ${0.12 + step * 0.11})`,
              }}
            >
              {value || ""}
            </div>
          );
        })}
      </div>
      <MovementControls disabled={stuck} onDirection={move} label="2048 direction" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Swipe the board, use the arrows, or slide your chosen control. No sound effects.</p>
        <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="h-4 w-4" /> New game</Button>
      </div>
    </div>
  );
};
