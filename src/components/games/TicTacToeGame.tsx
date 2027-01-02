import { ReactNode, useEffect, useState } from "react";
import { ArrowRight, RotateCcw, Scissors, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LevelPicker } from "./GameControls";
import {
  TIC_TAC_TOE_MAX_MARKS,
  TicTacToeMatch,
  TicTacToeMark,
  breakTicTacToeMark,
  chooseTicTacToeMove,
  createTicTacToeGame,
  getFadingIndices,
  getTicTacToeNextLevel,
  getTicTacToeOutcome,
  getTicTacToeStage,
  playTicTacToeMark,
} from "@/lib/games/ticTacToe";
import { playArcadeHaptic } from "@/lib/games/haptics";

const HUMAN: TicTacToeMark = "X";
const COMPUTER: TicTacToeMark = "O";

const Toggle = ({ pressed, onClick, children, label }: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
  label: string;
}) => (
  <Button
    type="button"
    size="sm"
    variant={pressed ? "default" : "outline"}
    aria-pressed={pressed}
    aria-label={label}
    className="h-8 gap-1.5 px-2.5 text-xs"
    onClick={onClick}
  >
    {children}
  </Button>
);

export const TicTacToeGame = () => {
  const [level, setLevel] = useState(2);
  const [fadingOverride, setFadingOverride] = useState<boolean | null>(null);
  const [passAndPlay, setPassAndPlay] = useState(false);
  const [starter, setStarter] = useState<TicTacToeMark>(HUMAN);
  const [match, setMatch] = useState<TicTacToeMatch>(() => createTicTacToeGame(2, HUMAN));
  const [breakMode, setBreakMode] = useState(false);
  const [wins, setWins] = useState(0);
  const [streak, setStreak] = useState(0);

  const stage = match.stage;
  const outcome = getTicTacToeOutcome(match.board, stage);
  const fadingIndices = getFadingIndices(match);
  const humanTurn = passAndPlay || match.turn === HUMAN;
  const breaksLeft = match.breaksLeft[match.turn];
  const fading = fadingOverride ?? getTicTacToeStage(level).fading;
  const thinking = !passAndPlay && outcome.status === "playing" && match.turn === COMPUTER;

  const decidedMark = outcome.status === "win" || outcome.status === "points" ? outcome.mark : null;
  const decided = outcome.status !== "playing";
  const nextLevel = getTicTacToeNextLevel(level, outcome);

  useEffect(() => {
    if (!decided) return;
    if (decidedMark === HUMAN) {
      setWins(current => current + 1);
      setStreak(current => current + 1);
      playArcadeHaptic("success");
    } else if (decidedMark === COMPUTER) {
      setStreak(0);
      playArcadeHaptic(passAndPlay ? "success" : "loss");
    }
  }, [decided, decidedMark, passAndPlay]);

  useEffect(() => {
    if (!thinking) return;
    const timer = window.setTimeout(() => {
      setMatch(current => {
        const move = chooseTicTacToeMove(current.board, COMPUTER, current.stage.level, current.stage, current.order);
        return move === null ? current : (playTicTacToeMark(current, move) ?? current);
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [thinking, match]);

  const startMatch = (nextLevel: number, nextStarter: TicTacToeMark, nextFading: boolean) => {
    setMatch(createTicTacToeGame(nextLevel, nextStarter, nextFading));
    setBreakMode(false);
  };

  const selectLevel = (next: number) => {
    setLevel(next);
    setFadingOverride(null);
    startMatch(next, starter, getTicTacToeStage(next).fading);
  };

  const toggleFading = () => {
    const next = !fading;
    setFadingOverride(next);
    startMatch(level, starter, next);
  };

  const togglePassAndPlay = () => {
    const next = !passAndPlay;
    setPassAndPlay(next);
    startMatch(level, starter, fading);
  };

  const selectStarter = (next: TicTacToeMark) => {
    setStarter(next);
    startMatch(level, next, fading);
  };

  const newGame = () => {
    const next = starter === HUMAN ? COMPUTER : HUMAN;
    setStarter(next);
    startMatch(level, next, fading);
  };

  const advanceLevel = () => {
    if (nextLevel === null) return;
    const nextStarter = starter === HUMAN ? COMPUTER : HUMAN;
    setLevel(nextLevel);
    setStarter(nextStarter);
    startMatch(nextLevel, nextStarter, fadingOverride ?? getTicTacToeStage(nextLevel).fading);
  };

  const play = (index: number) => {
    if (outcome.status !== "playing" || !humanTurn) return;
    if (breakMode) {
      if (match.board[index] !== (match.turn === HUMAN ? COMPUTER : HUMAN)) return;
      setMatch(breakTicTacToeMark(match, index) ?? match);
      setBreakMode(false);
      playArcadeHaptic("bump");
      return;
    }
    if (match.board[index] !== null || stage.blocked.includes(index)) return;
    const next = playTicTacToeMark(match, index);
    if (!next) return;
    if (getTicTacToeOutcome(next.board, next.stage).status === "playing") playArcadeHaptic("tick");
    setMatch(next);
  };

  const status = outcome.status === "win"
    ? (passAndPlay ? `${outcome.mark} wins!` : outcome.mark === HUMAN ? "You win!" : "The computer wins.")
    : outcome.status === "points"
      ? (passAndPlay
        ? `${outcome.mark} wins on count-back, ${outcome.scores.X}–${outcome.scores.O}.`
        : outcome.mark === HUMAN
          ? `You win on open lines, ${outcome.scores.X}–${outcome.scores.O}.`
          : `The computer wins on count-back, ${outcome.scores.O}–${outcome.scores.X}.`)
    : outcome.status === "draw"
      ? "It's a draw."
      : thinking
        ? "Computer is thinking…"
        : passAndPlay
          ? `${match.turn}'s turn — make four in a row.`
          : "Your turn — you're X.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LevelPicker level={level} onChange={selectLevel} label="Four to Win level" />
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>Level <strong className="text-foreground">{level}/7</strong></span>
          <span>Wins <strong className="text-foreground">{wins}</strong></span>
          <span>Streak <strong className="text-foreground">{streak}</strong></span>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-secondary/40 p-3">
        <p className="text-sm font-semibold text-foreground">
          Level {stage.level} · {stage.name}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{stage.hint}</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
          {stage.wild.length > 0 && <span><Sparkles className="mr-1 inline h-3 w-3" />Wild square counts for both players</span>}
          {stage.blocked.length > 0 && <span>■ Stone square cannot be played</span>}
          {stage.fading && <span>Fading marks — only {TIC_TAC_TOE_MAX_MARKS} per player</span>}
          <span>Break — remove one opponent mark, once a match</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Toggle pressed={fading} onClick={toggleFading} label="Fading marks">
          <Sparkles className="h-3.5 w-3.5" /> Fading marks
        </Toggle>
        <Toggle pressed={passAndPlay} onClick={togglePassAndPlay} label="Pass and play">
          <Users className="h-3.5 w-3.5" /> Pass and play
        </Toggle>
        <div className="flex items-center gap-1" role="group" aria-label="Who goes first">
          <Button
            type="button"
            size="sm"
            variant={starter === HUMAN ? "default" : "outline"}
            aria-pressed={starter === HUMAN}
            className="h-8 px-2.5 text-xs"
            onClick={() => selectStarter(HUMAN)}
          >
            {passAndPlay ? "X first" : "You first"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={starter === COMPUTER ? "default" : "outline"}
            aria-pressed={starter === COMPUTER}
            className="h-8 px-2.5 text-xs"
            onClick={() => selectStarter(COMPUTER)}
          >
            {passAndPlay ? "O first" : "Computer first"}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">{status}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={breakMode ? "default" : "outline"}
            size="sm"
            onClick={() => setBreakMode(current => !current)}
            disabled={breaksLeft <= 0 || outcome.status !== "playing" || !humanTurn}
            className="shrink-0"
          >
            <Scissors className="h-4 w-4" /> Break {breaksLeft}
          </Button>
          <Button variant="outline" size="sm" onClick={newGame} className="shrink-0">
            <RotateCcw className="h-4 w-4" /> {decided ? (nextLevel === null ? "Next game" : "Replay level") : "New game"}
          </Button>
          {nextLevel !== null && (
            <Button size="sm" onClick={advanceLevel} className="shrink-0">
              <ArrowRight className="h-4 w-4" /> Next level
            </Button>
          )}
        </div>
      </div>
      {decided && (
        <p className="text-xs text-muted-foreground">
          {nextLevel !== null ? `Next up: Level ${nextLevel} · ${getTicTacToeStage(nextLevel).name}` : "You've reached the final level. Play another game at level 7."}
        </p>
      )}

      <div
        className="mx-auto grid w-full gap-1.5 sm:gap-2"
        style={{
          gridTemplateColumns: `repeat(${stage.size}, minmax(0, 1fr))`,
          maxWidth: stage.size === 6 ? 480 : 420,
        }}
        role="grid"
        aria-label="Four to Win board"
      >
        {match.board.map((cell, index) => {
          const isBlocked = stage.blocked.includes(index);
          const isWild = stage.wild.includes(index);
          const isFading = fadingIndices.includes(index);
          const inWinLine = outcome.status === "win" && outcome.line.includes(index);
          const opponentMark: TicTacToeMark = match.turn === HUMAN ? COMPUTER : HUMAN;
          const canPlace = !breakMode && humanTurn && outcome.status === "playing" && cell === null && !isBlocked;
          const canBreak = breakMode && humanTurn && outcome.status === "playing" && cell === opponentMark;

          if (isBlocked) {
            return (
              <div
                key={index}
                aria-label={`Row ${Math.floor(index / stage.size) + 1}, column ${(index % stage.size) + 1}, stone square`}
                className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-border bg-background sm:rounded-xl"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" aria-hidden="true" />
              </div>
            );
          }

          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              aria-label={`Row ${Math.floor(index / stage.size) + 1}, column ${(index % stage.size) + 1}${cell ? `, ${cell}` : isWild ? ", wild square" : ", empty"}`}
              disabled={!canPlace && !canBreak}
              onClick={() => play(index)}
              className={`aspect-square rounded-lg border text-2xl font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-100 sm:rounded-xl sm:text-3xl ${
                inWinLine
                  ? "border-primary bg-primary/20 text-primary"
                  : canBreak
                    ? "border-destructive bg-destructive/10 text-foreground ring-2 ring-destructive/50"
                    : cell === null
                      ? isWild
                        ? "border-dashed border-primary/60 bg-primary/5 text-primary"
                        : "border-border bg-secondary text-foreground hover:border-primary hover:bg-primary/10"
                      : "border-border bg-secondary text-foreground"
              } ${cell === "O" ? "text-premium-gold" : ""} ${isFading ? "opacity-40" : ""}`}
            >
              {cell ?? (isWild ? "◆" : "")}
            </button>
          );
        })}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {breakMode ? "Pick an opponent mark to remove it." : "Make four in a row before the computer does."}
      </p>
    </div>
  );
};
