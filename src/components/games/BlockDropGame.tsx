import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronsDown, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ARCADE_MAX_LEVEL } from "@/lib/games/shared";
import {
  BLOCK_COLUMNS,
  BLOCK_LINES_PER_LEVEL,
  BLOCK_ROWS,
  BLOCK_SHAPES,
  BlockBoard,
  BlockPiece,
  blockPieceCollides,
  clearBlockLines,
  createBlockBag,
  createBlockBoard,
  getBlockDropInterval,
  getBlockDropLevel,
  getBlockDropLineScore,
  lockBlockPiece,
  moveBlockPiece,
  rotateBlockPiece,
  spawnBlockPiece,
} from "@/lib/games/blockDrop";
import { playArcadeHaptic } from "@/lib/games/haptics";
import { GameStats, GameSwipeSurface, MovementControls } from "./GameControls";
import { readGameColors } from "./gameTheme";

type Status = "ready" | "playing" | "paused" | "lost";
interface Game { board: BlockBoard; piece: BlockPiece; bag: number[]; lines: number; score: number }

const CELL = 24;
const WIDTH = BLOCK_COLUMNS * CELL;
const HEIGHT = BLOCK_ROWS * CELL;
const PIECE_COLORS = ["hsl(190 80% 55%)", "hsl(48 95% 55%)", "hsl(280 65% 65%)", "hsl(140 55% 50%)", "hsl(0 75% 60%)", "hsl(220 80% 65%)", "hsl(28 90% 58%)"];

function takeFromBag(bag: number[]): number {
  if (bag.length < 2) bag.push(...createBlockBag());
  return bag.shift() as number;
}

function createGame(): Game {
  const bag = createBlockBag();
  return { board: createBlockBoard(), piece: spawnBlockPiece(takeFromBag(bag)), bag, lines: 0, score: 0 };
}

export const BlockDropGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game>(createGame());
  const [status, setStatus] = useState<Status>("ready");
  const [lines, setLines] = useState(0);
  const [score, setScore] = useState(0);
  const [nextType, setNextType] = useState(gameRef.current.bag[0]);
  const level = getBlockDropLevel(lines);

  const draw = useCallback(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const colors = readGameColors();
    const game = gameRef.current;
    context.fillStyle = colors.background;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    const block = (x: number, y: number, color: string) => {
      context.fillStyle = color;
      context.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
    };
    game.board.forEach((row, y) => row.forEach((cell, x) => { if (cell) block(x, y, PIECE_COLORS[cell - 1]); }));
    let landing = game.piece;
    for (let next = moveBlockPiece(game.board, landing, 0, 1); next; next = moveBlockPiece(game.board, landing, 0, 1)) landing = next;
    landing.matrix.forEach((row, y) => row.forEach((filled, x) => { if (filled && landing.y + y >= 0) block(landing.x + x, landing.y + y, colors.surface); }));
    game.piece.matrix.forEach((row, y) => row.forEach((filled, x) => {
      if (filled && game.piece.y + y >= 0) block(game.piece.x + x, game.piece.y + y, PIECE_COLORS[game.piece.type]);
    }));
  }, []);

  const settle = useCallback(() => {
    const game = gameRef.current;
    const previousLevel = getBlockDropLevel(game.lines);
    const result = clearBlockLines(lockBlockPiece(game.board, game.piece));
    game.board = result.board;
    game.score += getBlockDropLineScore(result.cleared, getBlockDropLevel(game.lines));
    game.lines += result.cleared;
    game.piece = spawnBlockPiece(takeFromBag(game.bag));
    setLines(game.lines);
    setScore(game.score);
    setNextType(game.bag[0]);
    if (blockPieceCollides(game.board, game.piece)) {
      setStatus("lost");
      playArcadeHaptic("loss");
    } else {
      playArcadeHaptic(getBlockDropLevel(game.lines) > previousLevel ? "success" : "bump");
    }
  }, []);

  const act = useCallback((action: "left" | "right" | "rotate" | "down" | "drop") => {
    if (status !== "playing") return;
    const game = gameRef.current;
    if (action === "left" || action === "right") {
      game.piece = moveBlockPiece(game.board, game.piece, action === "left" ? -1 : 1, 0) ?? game.piece;
    } else if (action === "rotate") {
      game.piece = rotateBlockPiece(game.board, game.piece) ?? game.piece;
    } else if (action === "down") {
      const moved = moveBlockPiece(game.board, game.piece, 0, 1);
      if (moved) game.piece = moved;
      else settle();
    } else {
      for (let next = moveBlockPiece(game.board, game.piece, 0, 1); next; next = moveBlockPiece(game.board, game.piece, 0, 1)) game.piece = next;
      settle();
    }
    draw();
  }, [status, draw, settle]);

  useEffect(() => {
    draw();
    if (status !== "playing") return;
    const timer = window.setInterval(() => act("down"), getBlockDropInterval(level));
    return () => window.clearInterval(timer);
  }, [status, level, act, draw]);

  const reset = () => {
    gameRef.current = createGame();
    setLines(0);
    setScore(0);
    setNextType(gameRef.current.bag[0]);
    setStatus("ready");
  };

  const start = () => {
    if (status === "lost") {
      gameRef.current = createGame();
      setLines(0);
      setScore(0);
      setNextType(gameRef.current.bag[0]);
    }
    setStatus("playing");
    wrapperRef.current?.focus();
  };

  const statusText = status === "ready" ? "Press Start and complete rows to clear them."
    : status === "playing" ? (level >= ARCADE_MAX_LEVEL ? "Top level — keep the stack low." : `${BLOCK_LINES_PER_LEVEL - (lines % BLOCK_LINES_PER_LEVEL)} more rows to reach Level ${level + 1}.`)
    : status === "paused" ? "Game paused."
    : `The stack reached the top on Level ${level}.`;

  const control = (label: string, action: Parameters<typeof act>[0], Icon: typeof ArrowLeft) => (
    <Button type="button" variant="outline" size="icon" aria-label={label} className="h-12 w-12 touch-manipulation" onClick={() => act(action)}>
      <Icon className="h-5 w-5" />
    </Button>
  );

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      className="space-y-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onKeyDown={event => {
        if (event.target !== event.currentTarget && event.key === " ") return;
        const action = event.key === "ArrowLeft" ? "left" : event.key === "ArrowRight" ? "right" : event.key === "ArrowUp" ? "rotate" : event.key === "ArrowDown" ? "down" : event.key === " " ? "drop" : null;
        if (action && status === "playing") {
          event.preventDefault();
          act(action);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground" aria-live="polite">{statusText}</p>
        <GameStats items={[{ label: "Level", value: `${level}/${ARCADE_MAX_LEVEL}` }, { label: "Rows", value: lines }, { label: "Score", value: score }]} />
      </div>
      <div className="flex items-start justify-center gap-4">
        <GameSwipeSurface
          label="Block Drop"
          disabled={status !== "playing"}
          repeatDown
          onDirection={direction => act(direction === "up" ? "rotate" : direction)}
          className="w-full max-w-[240px]"
        >
          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            aria-label="Block Drop game board. Swipe left or right to move, up to turn, or down to speed up the drop."
            className="block w-full rounded-xl border border-border"
          />
        </GameSwipeSurface>
        <div className="space-y-2 text-xs text-muted-foreground">
          <p>Next</p>
          <div className="grid w-16 grid-cols-4 gap-0.5" aria-label="Next block">
            {Array.from({ length: 16 }, (_, index) => {
              const shape = BLOCK_SHAPES[nextType];
              const filled = shape[Math.floor(index / 4)]?.[index % 4];
              return <span key={index} className="aspect-square rounded-sm" style={{ backgroundColor: filled ? PIECE_COLORS[nextType] : "transparent" }} />;
            })}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4" role="group" aria-label="Block Drop controls">
        <MovementControls label="Block Drop direction" disabled={status !== "playing"} repeat onDirection={direction => act(direction === "up" ? "rotate" : direction)} />
        <div className="flex gap-2">
          {control("Turn block", "rotate", RotateCw)}
          {control("Drop block", "drop", ChevronsDown)}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Swipe on the board: left/right move, up turns, down speeds up. Arrow keys and Space also work. No sound effects.</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</Button>
          <Button size="sm" onClick={() => status === "playing" ? setStatus("paused") : start()}>
            {status === "playing" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {status === "playing" ? "Pause" : status === "paused" ? "Resume" : status === "lost" ? "Play again" : "Start"}
          </Button>
        </div>
      </div>
    </div>
  );
};
