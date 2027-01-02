import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BRICK_BREAKER_HEIGHT,
  BRICK_BREAKER_WIDTH,
  BreakerBrick,
  circleTouchesRect,
  createBreakerBricks,
  getBrickBreakerLevelConfig,
  getPaddleBounceVelocity,
  hitBreakerBrick,
} from "@/lib/games/brickBreaker";
import { ARCADE_MAX_LEVEL } from "@/lib/games/shared";
import { playArcadeHaptic } from "@/lib/games/haptics";
import { CompletedLevelControls } from "./GameControls";

type GameStatus = "ready" | "playing" | "paused" | "level-clear" | "lost" | "won";
interface Ball { x: number; y: number; vx: number; vy: number; radius: number }
interface GameState { level: number; ball: Ball; paddleX: number; paddleWidth: number; ballSpeed: number; bricks: BreakerBrick[] }

const PADDLE_HEIGHT = 12;
const PADDLE_Y = BRICK_BREAKER_HEIGHT - 30;

function createBall(speed: number): Ball {
  const launch = getPaddleBounceVelocity(0.42, speed);
  return { x: BRICK_BREAKER_WIDTH / 2, y: BRICK_BREAKER_HEIGHT - 58, vx: launch.x, vy: launch.y, radius: 7 };
}

function createGame(level = 1): GameState {
  const config = getBrickBreakerLevelConfig(level);
  return {
    level: config.level,
    ball: createBall(config.ballSpeed),
    paddleX: (BRICK_BREAKER_WIDTH - config.paddleWidth) / 2,
    paddleWidth: config.paddleWidth,
    ballSpeed: config.ballSpeed,
    bricks: createBreakerBricks(config.level),
  };
}

export const BrickBreakerGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameState>(createGame(1));
  const livesRef = useRef(3);
  const [status, setStatus] = useState<GameStatus>("ready");
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const styles = getComputedStyle(document.documentElement);
    const token = (name: string, fallback: string) => {
      const value = styles.getPropertyValue(name).trim();
      return value ? `hsl(${value})` : fallback;
    };
    const background = token("--card", "#101b20");
    const foreground = token("--foreground", "#f5f5f5");
    const primary = token("--primary", "#45c7e8");
    const gold = token("--premium-gold", "#ffd21a");
    const game = gameRef.current;

    context.clearRect(0, 0, BRICK_BREAKER_WIDTH, BRICK_BREAKER_HEIGHT);
    context.fillStyle = background;
    context.fillRect(0, 0, BRICK_BREAKER_WIDTH, BRICK_BREAKER_HEIGHT);

    game.bricks.filter(brick => brick.alive).forEach(brick => {
      context.fillStyle = brick.row % 2 === 0 ? primary : gold;
      context.fillRect(brick.x, brick.y, brick.width, brick.height);
      if (brick.hits > 1) {
        context.strokeStyle = foreground;
        context.lineWidth = 2;
        context.strokeRect(brick.x + 1, brick.y + 1, brick.width - 2, brick.height - 2);
        context.fillStyle = foreground;
        const pipWidth = brick.hits >= 3 ? 22 : 12;
        context.fillRect(brick.x + (brick.width - pipWidth) / 2, brick.y + brick.height / 2 - 2, pipWidth, 4);
      }
    });

    context.fillStyle = foreground;
    context.fillRect(game.paddleX, PADDLE_Y, game.paddleWidth, PADDLE_HEIGHT);
    context.beginPath();
    context.arc(game.ball.x, game.ball.y, game.ball.radius, 0, Math.PI * 2);
    context.fillStyle = primary;
    context.fill();
  }, []);

  const resetBall = () => {
    const game = gameRef.current;
    game.ball = createBall(game.ballSpeed);
    game.paddleX = (BRICK_BREAKER_WIDTH - game.paddleWidth) / 2;
  };

  const reset = () => {
    gameRef.current = createGame(1);
    livesRef.current = 3;
    setLevel(1);
    setLives(3);
    setScore(0);
    setStatus("ready");
  };

  const startNextLevel = () => {
    const nextLevel = gameRef.current.level + 1;
    gameRef.current = createGame(nextLevel);
    setLevel(nextLevel);
    setStatus("playing");
  };

  const replayLevel = () => {
    gameRef.current = createGame(level);
    livesRef.current = 3;
    setLives(3);
    setScore(0);
    setStatus("ready");
  };

  const start = () => {
    if (status === "level-clear") {
      startNextLevel();
      return;
    }
    if (status === "lost" || status === "won") {
      replayLevel();
    }
    setStatus("playing");
  };

  useEffect(() => {
    if (status !== "playing") {
      draw();
      return;
    }
    let frame = 0;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const game = gameRef.current;
      const ball = game.ball;
      ball.x += ball.vx;
      ball.y += ball.vy;

      if (ball.x - ball.radius <= 0) {
        ball.x = ball.radius;
        ball.vx = Math.abs(ball.vx);
      } else if (ball.x + ball.radius >= BRICK_BREAKER_WIDTH) {
        ball.x = BRICK_BREAKER_WIDTH - ball.radius;
        ball.vx = -Math.abs(ball.vx);
      }
      if (ball.y - ball.radius <= 0) {
        ball.y = ball.radius;
        ball.vy = Math.abs(ball.vy);
      }

      const paddle = { x: game.paddleX, y: PADDLE_Y, width: game.paddleWidth, height: PADDLE_HEIGHT };
      if (ball.vy > 0 && circleTouchesRect(ball, paddle)) {
        ball.y = PADDLE_Y - ball.radius;
        const offset = (ball.x - (game.paddleX + game.paddleWidth / 2)) / (game.paddleWidth / 2);
        const velocity = getPaddleBounceVelocity(offset, game.ballSpeed);
        ball.vx = velocity.x;
        ball.vy = velocity.y;
      }

      for (const brick of game.bricks) {
        if (!brick.alive || !circleTouchesRect(ball, brick)) continue;
        const points = hitBreakerBrick(brick);
        ball.vy = -ball.vy;
        setScore(current => current + points);
        const cleared = game.bricks.every(item => !item.alive);
        if (cleared) playArcadeHaptic("success");
        else if (!brick.alive) playArcadeHaptic("bump");
        if (cleared) setStatus(game.level >= ARCADE_MAX_LEVEL ? "won" : "level-clear");
        break;
      }

      if (ball.y - ball.radius > BRICK_BREAKER_HEIGHT) {
        const remaining = livesRef.current - 1;
        livesRef.current = remaining;
        setLives(remaining);
        playArcadeHaptic("loss");
        resetBall();
        setStatus(remaining > 0 ? "ready" : "lost");
      }

      draw();
      if (!cancelled) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [status, draw]);

  const movePaddle = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const paddleWidth = gameRef.current.paddleWidth;
    const x = (clientX - rect.left) * (BRICK_BREAKER_WIDTH / rect.width);
    gameRef.current.paddleX = Math.max(0, Math.min(BRICK_BREAKER_WIDTH - paddleWidth, x - paddleWidth / 2));
    if (status !== "playing") draw();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const direction = event.key === "ArrowLeft" ? -1 : 1;
      const paddleWidth = gameRef.current.paddleWidth;
      gameRef.current.paddleX = Math.max(0, Math.min(BRICK_BREAKER_WIDTH - paddleWidth, gameRef.current.paddleX + direction * 34));
      if (status !== "playing") draw();
    } else if (event.key === " ") {
      event.preventDefault();
      if (status === "playing") setStatus("paused");
      else start();
    }
  };

  const statusText = status === "ready" ? (lives < 3 ? `${lives} ${lives === 1 ? "life" : "lives"} left — tap to continue.` : "Tap the game or press Start.")
    : status === "playing" ? (level > 1 ? `Level ${level} — bordered bricks take extra hits.` : "Clear every brick.")
    : status === "paused" ? "Game paused."
    : status === "level-clear" ? `Level ${level} cleared! Ready for Level ${level + 1}.`
    : status === "won" ? "You cleared all 7 levels!"
    : `Game over on Level ${level} — try again.`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground" aria-live="polite">{statusText}</p>
        <div className="flex shrink-0 gap-3 text-xs text-muted-foreground">
          <span>Level <strong className="text-foreground">{level}/{ARCADE_MAX_LEVEL}</strong></span>
          <span>Score <strong className="text-foreground">{score}</strong></span>
          <span>Lives <strong className="text-foreground">{lives}</strong></span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={BRICK_BREAKER_WIDTH}
        height={BRICK_BREAKER_HEIGHT}
        tabIndex={0}
        aria-label="Brick Breaker game. Move the paddle with your finger, mouse, or left and right arrow keys."
        className="w-full rounded-xl border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ touchAction: "none" }}
        onKeyDown={handleKeyDown}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          movePaddle(event.clientX);
          if (status === "ready" || status === "paused" || status === "level-clear") start();
        }}
        onPointerMove={event => {
          if (event.pointerType === "mouse" || event.buttons > 0) movePaddle(event.clientX);
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Move with touch, mouse, or arrow keys. No sound effects.</p>
        {status === "level-clear" || status === "won" ? <CompletedLevelControls level={level} onNext={startNextLevel} onReplay={replayLevel} /> : <div className="flex gap-2">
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
