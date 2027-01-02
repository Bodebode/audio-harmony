import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ARCADE_MAX_LEVEL, Direction, getSwipeDirection } from "@/lib/games/shared";
import { createSnakeGame, queueSnakeDirection, SNAKE_SIZE, stepSnake } from "@/lib/games/snake";
import { playArcadeHaptic } from "@/lib/games/haptics";
import { CompletedLevelControls, MovementControls, GameStats, getKeyDirection } from "./GameControls";
import { readGameColors } from "./gameTheme";

type Status = "ready" | "playing" | "paused" | "level-clear" | "lost" | "won";
const CELL = 24;
const BOARD = SNAKE_SIZE * CELL;

export const SnakeGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef(createSnakeGame(1));
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [status, setStatus] = useState<Status>("ready");
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [eaten, setEaten] = useState(0);

  const draw = useCallback(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const colors = readGameColors();
    const game = gameRef.current;
    context.fillStyle = colors.background;
    context.fillRect(0, 0, BOARD, BOARD);
    context.fillStyle = colors.surface;
    game.obstacles.forEach(block => context.fillRect(block.x * CELL + 1, block.y * CELL + 1, CELL - 2, CELL - 2));
    context.fillStyle = colors.gold;
    context.beginPath();
    context.arc(game.food.x * CELL + CELL / 2, game.food.y * CELL + CELL / 2, CELL / 2 - 4, 0, Math.PI * 2);
    context.fill();
    game.snake.forEach((part, index) => {
      context.fillStyle = index === 0 ? colors.foreground : colors.primary;
      context.fillRect(part.x * CELL + 2, part.y * CELL + 2, CELL - 4, CELL - 4);
    });
  }, []);

  useEffect(() => {
    draw();
    if (status !== "playing") return;
    const timer = window.setInterval(() => {
      const game = gameRef.current;
      const result = stepSnake(game);
      if (result === "ate" || result === "level-clear") {
        setScore(current => current + 10 * game.level);
        setEaten(game.eaten);
      }
      if (result === "dead") {
        playArcadeHaptic("loss");
        setStatus("lost");
      }
      if (result === "level-clear") {
        playArcadeHaptic("success");
        setStatus(game.level >= ARCADE_MAX_LEVEL ? "won" : "level-clear");
      }
      draw();
    }, gameRef.current.tickMs);
    return () => window.clearInterval(timer);
  }, [status, level, draw]);

  const loadLevel = (nextLevel: number) => {
    gameRef.current = createSnakeGame(nextLevel);
    setLevel(nextLevel);
    setEaten(0);
  };

  const reset = () => {
    loadLevel(1);
    setScore(0);
    setStatus("ready");
  };

  const replayLevel = () => {
    loadLevel(level);
    setScore(0);
    setStatus("ready");
  };

  const start = () => {
    if (status === "level-clear") loadLevel(level + 1);
    else if (status === "lost") {
      loadLevel(level);
      setScore(0);
    } else if (status === "won") {
      loadLevel(level);
      setScore(0);
    }
    setStatus("playing");
    wrapperRef.current?.focus();
  };

  const steer = (direction: Direction) => {
    if (status === "ready" || status === "paused") setStatus("playing");
    queueSnakeDirection(gameRef.current, direction);
  };

  const statusText = status === "ready" ? "Press Start, then steer with swipes, the arrows, or the thumbstick."
    : status === "playing" ? `Collect ${gameRef.current.target} notes to clear Level ${level}.`
    : status === "paused" ? "Game paused."
    : status === "level-clear" ? `Level ${level} cleared! Ready for Level ${level + 1}.`
    : status === "won" ? "You cleared all 7 levels!"
    : `You crashed on Level ${level} — try it again.`;

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      className="space-y-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onKeyDown={event => {
        const direction = getKeyDirection(event.key);
        if (direction) {
          event.preventDefault();
          steer(direction);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground" aria-live="polite">{statusText}</p>
        <GameStats items={[{ label: "Level", value: `${level}/${ARCADE_MAX_LEVEL}` }, { label: "Notes", value: `${eaten}/${gameRef.current.target}` }, { label: "Score", value: score }]} />
      </div>
      <canvas
        ref={canvasRef}
        width={BOARD}
        height={BOARD}
        aria-label="Snake game board. Swipe or use the arrow keys to steer."
        className="mx-auto block w-full max-w-[432px] rounded-xl border border-border"
        style={{ touchAction: "none" }}
        onPointerDown={event => { swipeStart.current = { x: event.clientX, y: event.clientY }; }}
        onPointerUp={event => {
          const from = swipeStart.current;
          swipeStart.current = null;
          if (!from) return;
          const direction = getSwipeDirection(event.clientX - from.x, event.clientY - from.y);
          if (direction) steer(direction);
        }}
      />
      <MovementControls disabled={status === "lost" || status === "won" || status === "level-clear"} onDirection={steer} label="Snake direction" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Avoid the walls, blocks, and your own tail. No sound effects.</p>
        {status === "level-clear" || status === "won" ? <CompletedLevelControls level={level} onNext={start} onReplay={replayLevel} /> : <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</Button>
          <Button size="sm" onClick={() => status === "playing" ? setStatus("paused") : start()}>
            {status === "playing" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {status === "playing" ? "Pause" : status === "paused" ? "Resume" : status === "lost" ? "Try again" : "Start"}
          </Button>
        </div>}
      </div>
    </div>
  );
};
