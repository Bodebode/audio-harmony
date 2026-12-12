import { useEffect, useRef, useState } from "react";
import { songs } from "@/data/songs";
import { igbagboMiLyrics } from "@/components/LyricsDisplay";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

// Owner tool: tap once per lyric line while the song plays to capture timings.
const LyricsSync = () => {
  const [songId, setSongId] = useState<number>(songs.find(s => s.title.startsWith("Igbagbo"))?.id ?? songs[0].id);
  const [text, setText] = useState(igbagboMiLyrics.join("\n"));
  const [times, setTimes] = useState<number[]>([]);
  const [now, setNow] = useState(0);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const song = songs.find(s => s.id === songId)!;
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const next = times.length;

  const mark = () => {
    const a = audioRef.current;
    if (!a || next >= lines.length) return;
    setTimes(t => [...t, Math.round(a.currentTime * 10) / 10]);
  };
  const undo = () => setTimes(t => t.slice(0, -1));
  const restart = () => {
    setTimes([]);
    if (audioRef.current) audioRef.current.currentTime = 0;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "TEXTAREA") return;
      if (e.code === "Space") { e.preventDefault(); mark(); }
      if (e.code === "Backspace") { e.preventDefault(); undo(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const output = `Song ${song.id} – ${song.title}\n` +
    times.map((t, i) => `${t} | ${lines[i]}`).join("\n");

  return (
    <main className="min-h-screen bg-background text-foreground p-4 max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Lyrics timing tool</h1>
      <p className="text-sm text-muted-foreground">
        Press play, then tap <b>Next line</b> (or Space) the moment each line starts. Made a mistake? Tap Undo (or Backspace) and rewind a little.
      </p>
      <label className="block text-sm">Song
        <select className="mt-1 w-full rounded-md border bg-background p-2" value={songId}
          onChange={e => { setSongId(Number(e.target.value)); setTimes([]); }}>
          {songs.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
      </label>
      <audio ref={audioRef} src={song.audioUrl} controls className="w-full"
        onTimeUpdate={e => setNow(e.currentTarget.currentTime)} />
      <div className="text-center text-sm text-muted-foreground">{fmt(now)}</div>

      <div className="rounded-lg border p-4 text-center space-y-1">
        <div className="text-xs text-muted-foreground">Previous: {lines[next - 1] ?? "—"}</div>
        <div className="text-lg font-semibold">{lines[next] ?? "All lines timed ✓"}</div>
        <div className="text-xs text-muted-foreground">Line {Math.min(next + 1, lines.length)} of {lines.length}</div>
      </div>
      <Button className="w-full h-20 text-xl" onClick={mark} disabled={next >= lines.length}>Next line</Button>
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={undo} disabled={!next}>Undo</Button>
        <Button variant="outline" className="flex-1" onClick={restart}>Start over</Button>
      </div>

      <details>
        <summary className="cursor-pointer text-sm">Edit lyrics (one line per row)</summary>
        <Textarea rows={10} value={text} onChange={e => { setText(e.target.value); setTimes([]); }} />
      </details>

      <div className="space-y-2">
        <h2 className="font-semibold">Result — copy and paste this into the chat</h2>
        <Textarea readOnly rows={8} value={output} />
        <Button onClick={() => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
          disabled={!next}>{copied ? "Copied!" : "Copy result"}</Button>
      </div>
    </main>
  );
};

export default LyricsSync;
