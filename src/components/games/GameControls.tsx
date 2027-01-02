import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ARCADE_MAX_LEVEL, Direction, getArcadeNextLevel } from "@/lib/games/shared";

const LEVELS = Array.from({ length: ARCADE_MAX_LEVEL }, (_, index) => index + 1);

export const CompletedLevelControls = ({ level, onNext, onReplay }: {
  level: number; onNext: (level: number) => void; onReplay: () => void;
}) => {
  const next = getArcadeNextLevel(level, true);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap justify-end gap-2">
        {next !== null && <Button variant="outline" size="sm" onClick={onReplay}><RotateCcw className="h-4 w-4" /> Replay level</Button>}
        <Button size="sm" onClick={() => next === null ? onReplay() : onNext(next)}>
          <ArrowRight className="h-4 w-4" /> {next === null ? "Next game" : "Next level"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {next === null ? "You've reached the final level. Play another game at level 7." : `Next up: Level ${next}`}
      </p>
    </div>
  );
};

export const LevelPicker = ({ level, onChange, label }: { level: number; onChange: (level: number) => void; label: string }) => (
  <div className="flex items-center gap-1" role="group" aria-label={label}>
    {LEVELS.map(option => (
      <Button
        key={option}
        type="button"
        size="sm"
        variant={level === option ? "default" : "outline"}
        aria-pressed={level === option}
        aria-label={`Level ${option}`}
        className="h-8 w-8 p-0"
        onClick={() => onChange(option)}
      >
        {option}
      </Button>
    ))}
  </div>
);

export const GameStats = ({ items }: { items: { label: string; value: string | number }[] }) => (
  <div className="flex shrink-0 flex-wrap gap-3 text-xs text-muted-foreground">
    {items.map(item => (
      <span key={item.label}>{item.label} <strong className="text-foreground">{item.value}</strong></span>
    ))}
  </div>
);

export const DirectionPad = ({ onDirection, label }: { onDirection: (direction: Direction) => void; label: string }) => {
  const key = (direction: Direction, Icon: typeof ArrowUp, position: string) => (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={`Move ${direction}`}
      className={`h-12 w-12 touch-manipulation ${position}`}
      onClick={() => onDirection(direction)}
    >
      <Icon className="h-5 w-5" />
    </Button>
  );
  return (
    <div className="mx-auto grid w-fit grid-cols-3 grid-rows-2 gap-2" role="group" aria-label={label}>
      {key("up", ArrowUp, "col-start-2 row-start-1")}
      {key("left", ArrowLeft, "col-start-1 row-start-2")}
      {key("down", ArrowDown, "col-start-2 row-start-2")}
      {key("right", ArrowRight, "col-start-3 row-start-2")}
    </div>
  );
};

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
  W: "up", S: "down", A: "left", D: "right",
};

export const getKeyDirection = (key: string): Direction | null => KEY_DIRECTIONS[key] ?? null;
