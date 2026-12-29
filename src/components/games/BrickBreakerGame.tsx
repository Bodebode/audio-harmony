import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BRICK_BREAKER_HEIGHT,
  BRICK_BREAKER_WIDTH,
  BreakerBrick,
  circleTouchesRect,
  createBreakerBricks,
  getPaddleBounceVelocity,
} from "@/lib/games/brickBreaker";

type GameStatus = "ready" | "playing" | "paused" | "won" | "lost";
interface Ball { x: number; y: number; vx: number; vy: number; radius: number }
interface GameState { ball: Ball; paddleX: number; bricks: BreakerBrick[] }

const PADDLE_WIDTH = 112;
const PADDLE_HEIGHT = 12;
const PADDLE_Y = BRICK_BREAKER_HEIGHT - 30;

function createBall(): Ball {
  return { x: BRICK_BREAKER_WIDTH / 2, y: BRICK_BREAKER_HEIGHT - 58, vx: 3.6, vy: -5.2, radius: 7 };
}

function createGame(): GameState {
  return { ball: createBall(), paddleX: (BRICK_BREAKER_WIDTH - PADDLE_WIDTH) / 2, bricks: createBreakerBricks() };
}

export const BrickBreakerGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameState>(createGame());
  const livesRef = useRef(3);
  const [status, setStatus] = useState<GameStatus>("ready");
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
    });

    context.fillStyle = foreground;
    context.fillRect(game.paddleX, PADDLE_Y, PADDLE_WIDTH, PADDLE_HEIGHT);
    context.beginPath();
    context.arc(game.ball.x, game.ball.y, game.ball.radius, 0, Math.PI * 2);
    context.fillStyle = primary;
    context.fill();
  }, []);

  const resetBall = () => {
    gameRef.current.ball = createBall();
    gameRef.current.paddleX = (BRICK_BREAKER_WIDTH - PADDLE_WIDTH) / 2;
  };

  const reset = () => {
    gameRef.current = createGame();
    livesRef.current = 3;
    setLives(3);
    setScore(0);
    setStatus("ready");
  };

  const start = () => {
    if (status === "won" || status === "lost") {
      reset();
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

      const paddle = { x: game.paddleX, y: PADDLE_Y, width: PADDLE_WIDTH, height: PADDLE_HEIGHT };
      if (ball.vy > 0 && circleTouchesRect(ball, paddle)) {
        ball.y = PADDLE_Y - ball.radius;
        const velocity = getPaddleBounceVelocity((ball.x - (game.paddleX + PADDLE_WIDTH / 2)) / (PADDLE_WIDTH / 2));
        ball.vx = velocity.x;
        ball.vy = velocity.y;
      }

      for (const brick of game.bricks) {
        if (!brick.alive || !circleTouchesRect(ball, brick)) continue;
        brick.alive = false;
        ball.vy = -ball.vy;
        setScore(current => current + 10);
        if (game.bricks.every(item => !item.alive)) setStatus("won");
        break;
      }

      if (ball.y - ball.radius > BRICK_BREAKER_HEIGHT) {
        const remaining = livesRef.current - 1;
        livesRef.current = remaining;
        setLives(remaining);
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
    const x = (clientX - rect.left) * (BRICK_BREAKER_WIDTH / rect.width);
    gameRef.current.paddleX = Math.max(0, Math.min(BRICK_BREAKER_WIDTH - PADDLE_WIDTH, x - PADDLE_WIDTH / 2));
    if (status !== "playing") draw();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const direction = event.key === "ArrowLeft" ? -1 : 1;
      gameRef.current.paddleX = Math.max(0, Math.min(BRICK_BREAKER_WIDTH - PADDLE_WIDTH, gameRef.current.paddleX + direction * 34));
      if (status !== "playing") draw();
    } else if (event.key === " ") {
      event.preventDefault();
      if (status === "playing") setStatus("paused");
      else start();
    }
  };

  const statusText = status === "ready" ? (lives < 3 ? `${lives} ${lives === 1 ? "life" : "lives"} left — tap to continue.` : "Tap the game or press Start.")
    : status === "playing" ? "Clear every brick."
    : status === "paused" ? "Game paused."
    : status === "won" ? "You cleared the wall!"
    : "Game over — try again.";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground" aria-live="polite">{statusText}</p>
        <div className="flex shrink-0 gap-3 text-xs text-muted-foreground">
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
          if (status === "ready" || status === "paused") start();
        }}
        onPointerMove={event => {
          if (event.pointerType === "mouse" || event.buttons > 0) movePaddle(event.clientX);
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Move with touch, mouse, or arrow keys. No sound effects.</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</Button>
          <Button size="sm" onClick={() => status === "playing" ? setStatus("paused") : start()}>
            {status === "playing" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {status === "playing" ? "Pause" : status === "paused" ? "Resume" : status === "won" || status === "lost" ? "Play again" : "Start"}
          </Button>
        </div>
      </div>
    </div>
  );
};
