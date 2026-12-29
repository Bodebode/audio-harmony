import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  chooseTicTacToeMove,
  createTicTacToeBoard,
  getTicTacToeWinner,
  TicTacToeBoard,
  TicTacToeDifficulty,
} from "@/lib/games/ticTacToe";

const DIFFICULTIES: { id: TicTacToeDifficulty; label: string }[] = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

export const TicTacToeGame = () => {
  const [board, setBoard] = useState<TicTacToeBoard>(createTicTacToeBoard);
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [difficulty, setDifficulty] = useState<TicTacToeDifficulty>("medium");
  const [wins, setWins] = useState(0);
  const [streak, setStreak] = useState(0);
  const winner = getTicTacToeWinner(board);
  const winnerMark = winner?.mark ?? null;
  const isDraw = !winner && board.every(cell => cell !== null);

  useEffect(() => {
    if (winnerMark === "X") {
      setWins(current => current + 1);
      setStreak(current => current + 1);
    } else if (winnerMark === "O") {
      setStreak(0);
    }
  }, [winnerMark]);

  useEffect(() => {
    if (turn !== "O" || winner || isDraw) return;
    const timer = window.setTimeout(() => {
      setBoard(current => {
        const move = chooseTicTacToeMove(current, "O", difficulty);
        if (move === null) return current;
        const next = [...current];
        next[move] = "O";
        return next;
      });
      setTurn("X");
    }, 350);
    return () => window.clearTimeout(timer);
  }, [turn, winner, isDraw, difficulty]);

  const play = (index: number) => {
    if (turn !== "X" || winner || isDraw || board[index]) return;
    const next = [...board];
    next[index] = "X";
    setBoard(next);
    setTurn("O");
  };

  const reset = () => {
    setBoard(createTicTacToeBoard());
    setTurn("X");
  };

  const selectDifficulty = (next: TicTacToeDifficulty) => {
    setDifficulty(next);
    setBoard(createTicTacToeBoard());
    setTurn("X");
  };

  const status = winner
    ? winner.mark === "X" ? "You win!" : "The computer wins."
    : isDraw ? "It's a draw." : turn === "O" ? "Computer is thinking…" : "Your turn — you're X.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1" role="group" aria-label="Tic-Tac-Toe difficulty">
          {DIFFICULTIES.map(option => (
            <Button
              key={option.id}
              type="button"
              size="sm"
              variant={difficulty === option.id ? "default" : "outline"}
              aria-pressed={difficulty === option.id}
              onClick={() => selectDifficulty(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>Level <strong className="capitalize text-foreground">{difficulty}</strong></span>
          <span>Wins <strong className="text-foreground">{wins}</strong></span>
          <span>Streak <strong className="text-foreground">{streak}</strong></span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">{status}</p>
        <Button variant="outline" size="sm" onClick={reset} className="shrink-0">
          <RotateCcw className="h-4 w-4" /> New game
        </Button>
      </div>
      <div className="mx-auto grid max-w-[320px] grid-cols-3 gap-2" role="grid" aria-label="Tic-Tac-Toe board">
        {board.map((cell, index) => (
          <button
            key={index}
            type="button"
            role="gridcell"
            aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}${cell ? `, ${cell}` : ", empty"}`}
            disabled={Boolean(cell) || turn !== "X" || Boolean(winner) || isDraw}
            onClick={() => play(index)}
            className={`aspect-square rounded-xl border text-5xl font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-100 ${
              winner?.line.some(cell => cell === index)
                ? "border-primary bg-primary/20 text-primary"
                : "border-border bg-secondary text-foreground hover:border-primary hover:bg-primary/10"
            } ${cell === "O" ? "text-premium-gold" : ""}`}
          >
            {cell}
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground">Make three in a row before the computer does.</p>
    </div>
  );
};
