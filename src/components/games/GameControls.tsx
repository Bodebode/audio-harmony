import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ARCADE_MAX_LEVEL, Direction, getArcadeNextLevel, getSwipeDirection, getThumbstickInput, shouldRepeatThumbstick } from "@/lib/games/shared";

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

/** Directional gestures on a game board, with optional held soft-drop repetition. */
export const GameSwipeSurface = ({ children, onDirection, label, disabled = false, repeatDown = false, className = "" }: {
  children: ReactNode;
  onDirection: (direction: Direction) => void;
  label: string;
  disabled?: boolean;
  repeatDown?: boolean;
  className?: string;
}) => {
  const surface = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const pointer = useRef<number | null>(null);
  const lastDirection = useRef<Direction | null>(null);
  const repeatTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callback = useRef(onDirection);
  callback.current = onDirection;
  const [direction, setDirection] = useState<Direction | null>(null);

  const stopRepeat = () => {
    if (repeatTimer.current !== null) clearTimeout(repeatTimer.current);
    repeatTimer.current = null;
  };
  const reset = () => {
    stopRepeat();
    start.current = null;
    lastDirection.current = null;
    const id = pointer.current;
    pointer.current = null;
    if (id !== null && surface.current?.hasPointerCapture(id)) surface.current.releasePointerCapture(id);
    setDirection(null);
  };
  const update = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || pointer.current !== event.pointerId || !start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    const next = getSwipeDirection(dx, dy);
    if (!next) {
      if (Math.hypot(dx, dy) < 12) {
        stopRepeat();
        lastDirection.current = null;
        setDirection(null);
      }
      return;
    }
    if (next === lastDirection.current) return;
    stopRepeat();
    lastDirection.current = next;
    setDirection(next);
    callback.current(next);
    if (repeatDown && next === "down") {
      const tick = () => {
        callback.current("down");
        repeatTimer.current = setTimeout(tick, 120);
      };
      repeatTimer.current = setTimeout(tick, 220);
    }
  };

  useEffect(() => {
    if (disabled) reset();
  }, [disabled]);
  useEffect(() => {
    const hide = () => { if (document.hidden) reset(); };
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", hide);
    return () => {
      stopRepeat();
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  return (
    <div
      ref={surface}
      role="group"
      aria-label={`${label} swipe area`}
      data-swipe-direction={direction ?? "neutral"}
      className={`select-none ${className}`}
      style={{ touchAction: "none" }}
      onPointerDown={event => {
        if (disabled || pointer.current !== null || event.button !== 0) return;
        event.preventDefault();
        pointer.current = event.pointerId;
        start.current = { x: event.clientX, y: event.clientY };
        lastDirection.current = null;
        setDirection(null);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={update}
      onPointerUp={event => { update(event); reset(); }}
      onPointerCancel={() => reset()}
      onLostPointerCapture={() => reset()}
    >
      {children}
    </div>
  );
};

export const MovementControls = (props: { onDirection: (direction: Direction) => void; label: string; disabled?: boolean; repeat?: boolean; repeatUp?: boolean }) => {
  const [style, setStyle] = useState("thumbstick");
  return <div className="space-y-3">
    <ToggleGroup type="single" value={style} onValueChange={value => value && setStyle(value)} variant="outline" aria-label={`${props.label} control style`}>
      <ToggleGroupItem value="thumbstick">Thumbstick</ToggleGroupItem>
      <ToggleGroupItem value="cross">Slideable cross pad</ToggleGroupItem>
    </ToggleGroup>
    <Thumbstick key={style} {...props} cross={style === "cross"} />
  </div>;
};

export const Thumbstick = ({ onDirection, label, disabled = false, repeat = false, cross = false, repeatUp = false }: {
  onDirection: (direction: Direction) => void; label: string; disabled?: boolean; repeat?: boolean; cross?: boolean; repeatUp?: boolean;
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [direction, setDirection] = useState<Direction | null>(null);
  const active = useRef<Direction | null>(null);
  const pointer = useRef<number | null>(null);
  const callback = useRef(onDirection);
  callback.current = onDirection;
  const pad = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  const reset = () => {
    clearTimer();
    active.current = null;
    const id = pointer.current;
    pointer.current = null;
    if (id !== null && pad.current?.hasPointerCapture(id)) pad.current.releasePointerCapture(id);
    setPosition({ x: 0, y: 0 });
    setDirection(null);
  };
  const select = (next: Direction | null) => {
    if (next === active.current) return;
    clearTimer();
    active.current = next;
    setDirection(next);
    if (!next) return;
    callback.current(next);
    if (shouldRepeatThumbstick(next, repeat, repeatUp)) {
      const tick = () => {
        callback.current(next);
        timer.current = setTimeout(tick, 140);
      };
      timer.current = setTimeout(tick, 280);
    }
  };
  useEffect(() => {
    if (disabled) reset();
  }, [disabled]);
  useEffect(() => {
    const hide = () => { if (document.hidden) reset(); };
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimer();
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={pad}
        role="group"
        aria-label={`${label} ${cross ? "cross pad" : "thumbstick"}`}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        data-direction={direction ?? "neutral"}
        className={`relative h-40 w-40 select-none ${cross ? "rounded-xl" : "rounded-full"} border-2 border-border bg-secondary shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${disabled ? "opacity-40" : "cursor-grab active:cursor-grabbing"}`}
        style={{ touchAction: "none" }}
        onPointerDown={event => {
          if (disabled || pointer.current !== null || event.button !== 0) return;
          event.preventDefault();
          pointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.focus({ preventScroll: true });
          const bounds = event.currentTarget.getBoundingClientRect();
          const input = getThumbstickInput(event.clientX - bounds.left - bounds.width / 2, event.clientY - bounds.top - bounds.height / 2);
          setPosition(input);
          select(input.direction);
        }}
        onPointerMove={event => {
          if (disabled || pointer.current !== event.pointerId) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const input = getThumbstickInput(event.clientX - bounds.left - bounds.width / 2, event.clientY - bounds.top - bounds.height / 2);
          setPosition(input);
          select(input.direction);
        }}
        onPointerUp={event => { if (pointer.current === event.pointerId) reset(); }}
        onPointerCancel={event => { if (pointer.current === event.pointerId) reset(); }}
        onLostPointerCapture={event => { if (pointer.current === event.pointerId) reset(); }}
        onBlur={reset}
        onKeyDown={event => {
          const next = getKeyDirection(event.key);
          if (next) {
            event.preventDefault();
            event.stopPropagation();
            if (!disabled) callback.current(next);
          }
        }}
      >
        {cross && <span aria-hidden="true" className="pointer-events-none absolute inset-2 bg-primary/15" style={{ clipPath: "polygon(33% 0,67% 0,67% 33%,100% 33%,100% 67%,67% 67%,67% 100%,33% 100%,33% 67%,0 67%,0 33%,33% 33%)" }} />}
        <ArrowUp aria-hidden="true" className="absolute left-1/2 top-2 h-5 w-5 -translate-x-1/2 text-muted-foreground" />
        <ArrowDown aria-hidden="true" className="absolute bottom-2 left-1/2 h-5 w-5 -translate-x-1/2 text-muted-foreground" />
        <ArrowLeft aria-hidden="true" className="absolute left-2 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <ArrowRight aria-hidden="true" className="absolute right-2 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-1/2 flex h-14 w-14 items-center justify-center ${cross ? "rounded-xl" : "rounded-full"} border-2 border-primary/50 bg-primary text-primary-foreground shadow-lg`} style={{ transform: `translate(calc(-50% + ${cross && (direction === "up" || direction === "down") ? 0 : position.x}px), calc(-50% + ${cross && (direction === "left" || direction === "right") ? 0 : position.y}px))`, transition: pointer.current === null ? "transform 120ms ease-out" : "none" }}>
          <span className="h-3 w-3 rounded-full bg-primary-foreground/60" />
        </span>
      </div>
      <p className="text-center text-xs text-muted-foreground">{repeat && !repeatUp ? "Slide and hold to move. Up turns the block." : label === "2048 direction" ? "Slide for one move. Return to centre to slide again." : "Hold and slide your thumb to steer."}</p>
    </div>
  );
};

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
  W: "up", S: "down", A: "left", D: "right",
};

export const getKeyDirection = (key: string): Direction | null => KEY_DIRECTIONS[key] ?? null;
