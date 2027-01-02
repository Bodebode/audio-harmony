import { useEffect, useState } from "react";
import { Eraser, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ARCADE_MAX_LEVEL } from "@/lib/games/shared";
import { createSudokuPuzzle } from "@/lib/games/sudoku";
import { playArcadeHaptic } from "@/lib/games/haptics";
import { CompletedLevelControls, GameStats, LevelPicker } from "./GameControls";

export const SudokuGame = () => {
  const [game, setGame] = useState(() => createSudokuPuzzle(1));
  const [values, setValues] = useState(() => [...game.puzzle]);
  const [selected, setSelected] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const level = game.level;
  const solved = values.every((value, index) => value === game.solution[index]);
  const left = values.filter((value, index) => value !== game.solution[index]).length;

  useEffect(() => {
    if (solved) playArcadeHaptic("success");
  }, [solved]);

  const load = (nextLevel: number) => {
    const next = createSudokuPuzzle(nextLevel);
    setGame(next);
    setValues([...next.puzzle]);
    setSelected(null);
    setMistakes(0);
  };

  const enter = (digit: number) => {
    if (selected === null || solved || game.puzzle[selected] !== 0) return;
    if (digit !== 0 && digit !== values[selected] && digit !== game.solution[selected]) setMistakes(current => current + 1);
    setValues(current => current.map((value, index) => index === selected ? digit : value));
  };

  const selectedValue = selected !== null ? values[selected] : 0;
  const statusText = solved
    ? (level >= ARCADE_MAX_LEVEL ? "Solved — you finished the hardest level!" : `Solved! Ready for Level ${level + 1}.`)
    : selected === null ? "Tap an empty square, then pick a number." : "Pick a number for the highlighted square.";

  return (
    <div
      tabIndex={0}
      className="space-y-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onKeyDown={event => {
        if (/^[1-9]$/.test(event.key)) enter(Number(event.key));
        else if (event.key === "Backspace" || event.key === "Delete") enter(0);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LevelPicker level={level} onChange={load} label="Sudoku level" />
        <GameStats items={[{ label: "Level", value: `${level}/${ARCADE_MAX_LEVEL}` }, { label: "Left", value: left }, { label: "Mistakes", value: mistakes }]} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">{statusText}</p>
        {!solved && <Button variant="outline" size="sm" onClick={() => load(level)} className="shrink-0"><RotateCcw className="h-4 w-4" /> New puzzle</Button>}
      </div>
      {solved && <CompletedLevelControls level={level} onNext={load} onReplay={() => load(level)} />}
      <div className="mx-auto grid w-full max-w-[400px] grid-cols-9 overflow-hidden rounded-xl border-2 border-foreground/40" role="grid" aria-label="Sudoku board">
        {values.map((value, index) => {
          const row = Math.floor(index / 9);
          const column = index % 9;
          const given = game.puzzle[index] !== 0;
          const wrong = value !== 0 && value !== game.solution[index];
          const isSelected = selected === index;
          const related = selected !== null && !isSelected && (Math.floor(selected / 9) === row || selected % 9 === column);
          const sameNumber = value !== 0 && value === selectedValue && !isSelected;
          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              aria-label={`Row ${row + 1}, column ${column + 1}, ${value ? value : "empty"}${given ? ", fixed" : ""}`}
              aria-selected={isSelected}
              onClick={() => setSelected(index)}
              className={`flex aspect-square items-center justify-center border-border text-base sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                column % 3 === 2 && column !== 8 ? "border-r-2 border-r-foreground/40" : column !== 8 ? "border-r" : ""
              } ${row % 3 === 2 && row !== 8 ? "border-b-2 border-b-foreground/40" : row !== 8 ? "border-b" : ""} ${
                wrong ? "bg-destructive/50" : isSelected ? "bg-primary/30" : sameNumber ? "bg-primary/20" : related ? "bg-primary/10" : "bg-card"
              } ${isSelected && wrong ? "ring-2 ring-inset ring-primary" : ""} ${wrong || given ? "font-bold text-foreground" : "font-medium text-primary"}`}
            >
              {value || ""}
            </button>
          );
        })}
      </div>
      <div className="mx-auto grid w-full max-w-[400px] grid-cols-5 gap-2" role="group" aria-label="Sudoku numbers">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => (
          <Button key={digit} type="button" variant="outline" className="h-11 touch-manipulation text-lg" aria-label={`Enter ${digit}`} onClick={() => enter(digit)}>
            {digit}
          </Button>
        ))}
        <Button type="button" variant="outline" className="h-11 touch-manipulation" aria-label="Erase square" onClick={() => enter(0)}>
          <Eraser className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-center text-xs text-muted-foreground">Fill every row, column, and box with 1–9. Wrong numbers are marked in red. No sound effects.</p>
    </div>
  );
};
