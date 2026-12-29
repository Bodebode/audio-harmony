import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  chooseConnectFourMove,
  CONNECT_FOUR_COLUMNS,
  ConnectFourBoard,
  ConnectFourDifficulty,
  createConnectFourBoard,
  dropConnectFourDisc,
  getConnectFourWinningCells,
  isConnectFourBoardFull,
} from "@/lib/games/connectFour";

const DIFFICULTIES: { id: ConnectFourDifficulty; label: string }[] = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

export const ConnectFourGame = () => {
  const [board, setBoard] = useState<ConnectFourBoard>(createConnectFourBoard);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [difficulty, setDifficulty] = useState<ConnectFourDifficulty>("medium");
  const [wins, setWins] = useState(0);
  const [streak, setStreak] = useState(0);
  const humanWin = getConnectFourWinningCells(board, 1);
  const computerWin = getConnectFourWinningCells(board, 2);
  const winner = humanWin.length ? 1 : computerWin.length ? 2 : null;
  const winningCells = winner === 1 ? humanWin : computerWin;
  const isDraw = !winner && isConnectFourBoardFull(board);

  useEffect(() => {
    if (winner === 1) {
      setWins(current => current + 1);
      setStreak(current => current + 1);
    } else if (winner === 2) {
      setStreak(0);
    }
  }, [winner]);

  useEffect(() => {
    if (turn !== 2 || winner || isDraw) return;
    const timer = window.setTimeout(() => {
      setBoard(current => {
        const column = chooseConnectFourMove(current, 2, difficulty);
        if (column === null) return current;
        return dropConnectFourDisc(current, column, 2)?.board ?? current;
      });
      setTurn(1);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [turn, winner, isDraw, difficulty]);

  const play = (column: number) => {
    if (turn !== 1 || winner || isDraw) return;
    const move = dropConnectFourDisc(board, column, 1);
    if (!move) return;
    setBoard(move.board);
    setTurn(2);
  };

  const reset = () => {
    setBoard(createConnectFourBoard());
    setTurn(1);
  };

  const selectDifficulty = (next: ConnectFourDifficulty) => {
    setDifficulty(next);
    setBoard(createConnectFourBoard());
    setTurn(1);
  };

  const status = winner
    ? winner === 1 ? "You connected four!" : "The computer connected four."
    : isDraw ? "The board is full — it's a draw." : turn === 2 ? "Computer is thinking…" : "Your turn — choose a column.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1" role="group" aria-label="Connect Four difficulty">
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
      <div className="mx-auto max-w-[560px] rounded-2xl border border-border bg-secondary p-2 sm:p-3" aria-label="Connect Four board">
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {Array.from({ length: CONNECT_FOUR_COLUMNS }, (_, column) => (
            <button
              key={column}
              type="button"
              aria-label={`Drop a disc in column ${column + 1}`}
              disabled={turn !== 1 || Boolean(winner) || isDraw || board[0][column] !== null}
              onClick={() => play(column)}
              className="flex flex-col gap-1 rounded-lg p-1 transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-100 sm:gap-2"
            >
              {board.map((row, index) => {
                const cell = row[column];
                const isWinningCell = winningCells.some(position => position.row === index && position.column === column);
                return (
                  <span
                    key={index}
                    aria-hidden="true"
                    className={`aspect-square w-full rounded-full border-2 transition-colors ${
                      isWinningCell ? "border-foreground" : "border-background/60"
                    } ${cell === 1 ? "bg-primary" : cell === 2 ? "bg-premium-gold" : "bg-background"}`}
                  />
                );
              })}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center gap-5 text-xs text-muted-foreground">
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-primary" /> You</span>
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-premium-gold" /> Computer</span>
      </div>
    </div>
  );
};
