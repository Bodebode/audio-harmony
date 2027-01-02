import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LevelPicker } from "./GameControls";
import {
  chooseTicTacToeMove,
  createTicTacToeBoard,
  getTicTacToeWinner,
  TicTacToeBoard,
} from "@/lib/games/ticTacToe";

export const TicTacToeGame = () => {
  const [board, setBoard] = useState<TicTacToeBoard>(createTicTacToeBoard);
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [difficulty, setDifficulty] = useState(4);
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

  const selectDifficulty = (next: number) => {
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
        <LevelPicker level={difficulty} onChange={selectDifficulty} label="Four to Win level" />
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>Level <strong className="text-foreground">{difficulty}/7</strong></span>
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
      <div className="mx-auto grid w-full max-w-[420px] grid-cols-5 gap-2" role="grid" aria-label="Four to Win board">
        {board.map((cell, index) => (
          <button
            key={index}
            type="button"
            role="gridcell"
            aria-label={`Row ${Math.floor(index / 5) + 1}, column ${(index % 5) + 1}${cell ? `, ${cell}` : ", empty"}`}
            disabled={Boolean(cell) || turn !== "X" || Boolean(winner) || isDraw}
            onClick={() => play(index)}
            className={`aspect-square rounded-lg border text-3xl font-bold sm:rounded-xl sm:text-4xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-100 ${
              winner?.line.some(cell => cell === index)
                ? "border-primary bg-primary/20 text-primary"
                : "border-border bg-secondary text-foreground hover:border-primary hover:bg-primary/10"
            } ${cell === "O" ? "text-premium-gold" : ""}`}
          >
            {cell}
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground">Make four in a row before the computer does.</p>
    </div>
  );
};
