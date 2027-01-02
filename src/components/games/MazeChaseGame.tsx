import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ARCADE_MAX_LEVEL, Direction, getSwipeDirection } from "@/lib/games/shared";
import { createMazeChase, MAZE_SIZE, MazeActor, setMazeDirection, stepMazeChase } from "@/lib/games/mazeChase";
import { playArcadeHaptic } from "@/lib/games/haptics";
import { CompletedLevelControls, MovementControls, GameStats, getKeyDirection } from "./GameControls";
import { readGameColors } from "./gameTheme";

type Status = "ready" | "playing" | "paused" | "level-clear" | "lost" | "won";
const CELL = 32;
const BOARD = MAZE_SIZE * CELL;
const BEAT_MS = 165;

export const MazeChaseGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef(createMazeChase(1));
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [status, setStatus] = useState<Status>("ready");
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  const draw = useCallback((progress = 1) => {
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const colors = readGameColors();
    const game = gameRef.current;
    const at = (actor: MazeActor) => ({
      x: (actor.prevX + (actor.x - actor.prevX) * progress) * CELL + CELL / 2,
      y: (actor.prevY + (actor.y - actor.prevY) * progress) * CELL + CELL / 2,
    });

    context.fillStyle = colors.background;
    context.fillRect(0, 0, BOARD, BOARD);
    for (let y = 0; y < MAZE_SIZE; y += 1) {
      for (let x = 0; x < MAZE_SIZE; x += 1) {
        if (game.grid[y][x] === 1) {
          context.fillStyle = colors.surface;
          context.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
        } else if (game.items[y][x] > 0) {
          context.fillStyle = colors.gold;
          context.beginPath();
          context.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, game.items[y][x] === 2 ? 8 : 3, 0, Math.PI * 2);
          context.fill();
        }
      }
    }

    const powered = game.powerLeft > 0;
    game.chaserList.forEach(chaser => {
      const spot = at(chaser);
      context.fillStyle = powered ? colors.muted : colors.danger;
      context.beginPath();
      context.arc(spot.x, spot.y - 2, 11, Math.PI, 0);
      context.lineTo(spot.x + 11, spot.y + 11);
      context.lineTo(spot.x + 4, spot.y + 6);
      context.lineTo(spot.x, spot.y + 11);
      context.lineTo(spot.x - 4, spot.y + 6);
      context.lineTo(spot.x - 11, spot.y + 11);
      context.closePath();
      context.fill();
      context.fillStyle = colors.background;
      context.fillRect(spot.x - 6, spot.y - 5, 4, 4);
      context.fillRect(spot.x + 2, spot.y - 5, 4, 4);
    });

    const player = at(game.player);
    context.fillStyle = powered ? colors.gold : colors.primary;
    context.beginPath();
    context.arc(player.x, player.y, 12, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = colors.background;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(player.x, player.y, 7, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = powered ? colors.primary : colors.gold;
    context.beginPath();
    context.arc(player.x, player.y, 3, 0, Math.PI * 2);
    context.fill();
  }, []);

  useEffect(() => {
    if (status !== "playing") {
      draw();
      return;
    }
    let frame = 0;
    let cancelled = false;
    let last = performance.now();
    let waited = 0;
    const loop = (now: number) => {
      if (cancelled) return;
      waited = Math.min(waited + now - last, BEAT_MS * 2);
      last = now;
      const game = gameRef.current;
      while (waited >= BEAT_MS && game.status === "playing") {
        waited -= BEAT_MS;
        const result = stepMazeChase(game);
        if (result === "caught" || result === "over") playArcadeHaptic("loss");
        if (result === "level-clear") playArcadeHaptic("success");
        setScore(game.score);
        setLives(game.lives);
      }
      if (game.status !== "playing") {
        draw();
        if (game.status === "caught") {
          game.status = "playing";
          setStatus("ready");
        } else if (game.status === "over") setStatus("lost");
        else setStatus(game.level >= ARCADE_MAX_LEVEL ? "won" : "level-clear");
        return;
      }
      draw(waited / BEAT_MS);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [status, draw]);

  const load = (nextLevel: number, keepScore: boolean) => {
    const previous = gameRef.current;
    gameRef.current = createMazeChase(nextLevel, keepScore ? previous.score : 0, keepScore ? previous.lives : 3);
    setLevel(nextLevel);
    setScore(gameRef.current.score);
    setLives(gameRef.current.lives);
  };

  const reset = () => {
    load(1, false);
    setStatus("ready");
  };

  const replayLevel = () => {
    load(level, false);
    setStatus("ready");
  };

  const start = () => {
    if (status === "level-clear") load(level + 1, true);
    else if (status === "lost" || status === "won") load(level, false);
    setStatus("playing");
    wrapperRef.current?.focus();
  };

  const steer = (direction: Direction) => {
    setMazeDirection(gameRef.current, direction);
    if (status === "ready" || status === "paused") setStatus("playing");
  };

  const statusText = status === "ready" ? (lives < 3 ? `Caught! ${lives} ${lives === 1 ? "life" : "lives"} left — pick a direction to continue.` : "Pick a direction to start collecting notes.")
    : status === "playing" ? "Collect every note. Big notes let you chase the chasers."
    : status === "paused" ? "Game paused."
    : status === "level-clear" ? `Maze ${level} cleared! Ready for Level ${level + 1}.`
    : status === "won" ? "You cleared all 7 mazes!"
    : `Game over on Level ${level} — try again.`;

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      className="space-y-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onKeyDown={event => {
        const direction = getKeyDirection(event.key);
        if (direction && status !== "lost" && status !== "won" && status !== "level-clear") {
          event.preventDefault();
          steer(direction);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground" aria-live="polite">{statusText}</p>
        <GameStats items={[{ label: "Level", value: `${level}/${ARCADE_MAX_LEVEL}` }, { label: "Score", value: score }, { label: "Lives", value: lives }]} />
      </div>
      <canvas
        ref={canvasRef}
        width={BOARD}
        height={BOARD}
        aria-label="Maze Chase game board. Swipe or use the arrow keys to move."
        className="mx-auto block w-full max-w-[480px] rounded-xl border border-border"
        style={{ touchAction: "none" }}
        onPointerDown={event => { swipeStart.current = { x: event.clientX, y: event.clientY }; }}
        onPointerUp={event => {
          const from = swipeStart.current;
          swipeStart.current = null;
          if (!from || status === "lost" || status === "won" || status === "level-clear") return;
          const direction = getSwipeDirection(event.clientX - from.x, event.clientY - from.y);
          if (direction) steer(direction);
        }}
      />
      {status !== "lost" && status !== "won" && status !== "level-clear" && (
        <MovementControls onDirection={steer} label="Maze Chase direction" />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Swipe, use the arrows, or slide your chosen control. No sound effects.</p>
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
