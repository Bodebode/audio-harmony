import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Slider } from '@/components/ui/slider';
import { createPressGame, movePressBumper, PRESS_TARGETS, PressMode, stepPressGame } from '@/lib/games/pressPop';
import { playArcadeHaptic } from '@/lib/games/haptics';
import { CompletedLevelControls, GameStats, LevelPicker, MovementControls, getKeyDirection } from './GameControls';

const MODES: { id: PressMode; name: string; instructions: string }[] = [
  { id: 'press', name: 'Control the Press', instructions: 'Hold Press to close the walls. Catch golden balls to split them; release to open. Red hazards appear from level 3.' },
  { id: 'split', name: 'Pop & Split', instructions: 'Steer the diamond bumper into golden balls to split them. The walls move automatically. Drag inside the circle or use the control below.' },
  { id: 'zen', name: 'Prediction / Zen Mode', instructions: 'Choose a launch angle and speed, then watch the automatic press. Reach the target before time runs out. No hazards.' },
];

export const PressPopGame = () => {
  const [mode, setMode] = useState<PressMode>('press');
  const [level, setLevel] = useState(1);
  const [angle, setAngle] = useState(35);
  const [speed, setSpeed] = useState(1);
  const game = useRef(createPressGame(1, 'press'));
  const [view, setView] = useState(game.current);
  const [status, setStatus] = useState<'ready' | 'playing' | 'paused' | 'won' | 'lost'>('ready');
  const pressing = useRef(false);
  const [held, setHeld] = useState(false);
  const pointer = useRef<number | null>(null);
  const arena = useRef<SVGSVGElement>(null);
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(1);
  const points = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<number | null>(null);
  const release = () => { pressing.current = false; setHeld(false); };
  const load = (next: number, nextMode = mode) => {
    release(); pointer.current = null;
    game.current = createPressGame(next, nextMode, angle);
    setView({ ...game.current }); setLevel(next); setStatus('ready');
  };
  const changeZoom = (value: number) => { zoomRef.current = Math.max(1, Math.min(2, value)); setZoom(zoomRef.current); };
  useEffect(() => {
    const el = arena.current;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const dy = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1);
      changeZoom(zoomRef.current * Math.exp(-dy * 0.0015));
    };
    el?.addEventListener('wheel', wheel, { passive: false });
    return () => el?.removeEventListener('wheel', wheel);
  }, []);
  useEffect(() => {
    const stop = () => { release(); setStatus(s => s === 'playing' ? 'paused' : s); };
    const hide = () => { if (document.hidden) stop(); };
    window.addEventListener('blur', stop); document.addEventListener('visibilitychange', hide);
    return () => { window.removeEventListener('blur', stop); document.removeEventListener('visibilitychange', hide); };
  }, []);
  useEffect(() => {
    if (status !== 'playing') return;
    let frame = 0, last = performance.now();
    const loop = (now: number) => {
      const previousBalls = game.current.balls.length;
      stepPressGame(game.current, (now - last) / 1000, pressing.current, speed); last = now;
      const split = game.current.balls.length > previousBalls;
      setView({ ...game.current, balls: [...game.current.balls] });
      if (game.current.status !== 'playing') {
        playArcadeHaptic(game.current.status === 'won' ? 'success' : 'loss');
        release(); setStatus(game.current.status); return;
      }
      if (split) playArcadeHaptic('bump');
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [status, speed]);
  const steer = (direction: 'up' | 'down' | 'left' | 'right') => {
    if (status !== 'playing') return;
    const { x, y } = game.current.bumper;
    movePressBumper(game.current, x + (direction === 'left' ? -16 : direction === 'right' ? 16 : 0), y + (direction === 'up' ? -16 : direction === 'down' ? 16 : 0));
  };
  const drag = (event: PointerEvent<SVGSVGElement>) => {
    if (mode !== 'split' || status !== 'playing') return;
    const box = event.currentTarget.getBoundingClientRect();
    movePressBumper(game.current, ((event.clientX - box.left) / box.width * 320 - 160) / zoomRef.current, ((event.clientY - box.top) / box.height * 320 - 160) / zoomRef.current);
  };
  const endPointer = (id: number) => { points.current.delete(id); pinch.current = null; if (pointer.current === id) pointer.current = null; };
  const limit = 150 - level * 8;
  return <div className="space-y-4" onKeyDown={event => { const d = getKeyDirection(event.key); if (mode === 'split' && d) { event.preventDefault(); steer(d); } }}>
    <ToggleGroup type="single" value={mode} variant="outline" className="flex-wrap" aria-label="Majestic Press Pop play style" onValueChange={value => { if (value) { setMode(value as PressMode); load(level, value as PressMode); } }}>
      {MODES.map(item => <ToggleGroupItem key={item.id} value={item.id} className="text-xs sm:text-sm">{item.name}</ToggleGroupItem>)}
    </ToggleGroup>
    <p className="text-sm text-muted-foreground">{MODES.find(item => item.id === mode)?.instructions}</p>
    <LevelPicker level={level} onChange={n => load(n)} label="Majestic Press Pop level" />
    <GameStats items={[{ label: 'Balls', value: `${view.balls.length}/${PRESS_TARGETS[level - 1]}` }, { label: 'Level', value: `${level}/7` }, { label: 'Time', value: `${Math.max(0, Math.ceil(limit - view.elapsed))}s` }, ...(mode !== 'zen' && level >= 3 ? [{ label: 'Lives', value: view.health }] : [])]} />
    <p className="text-sm font-medium text-foreground" role="status">{status === 'won' ? `Level ${level} complete!` : status === 'lost' ? 'Time or lives ran out. Try this level again.' : status === 'ready' ? 'Ready when you are — press Start.' : status === 'paused' ? 'Game paused.' : held ? 'Press closed — catch and multiply!' : 'Keep the golden balls bouncing.'}</p>
    <svg ref={arena} viewBox="-160 -160 320 320" role="img" aria-label="Majestic Press Pop circular arena" tabIndex={0} className="mx-auto block w-full max-w-[420px] overflow-hidden rounded-2xl border border-border bg-background" style={{ touchAction: 'none' }}
      onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); points.current.set(event.pointerId, { x: event.clientX, y: event.clientY }); if (pointer.current === null) { pointer.current = event.pointerId; drag(event); } }}
      onPointerMove={event => {
        if (!points.current.has(event.pointerId)) return;
        points.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (points.current.size === 2) { const [a, b] = [...points.current.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch.current) changeZoom(zoomRef.current * d / pinch.current); pinch.current = d; }
        else if (pointer.current === event.pointerId) drag(event);
      }} onPointerUp={event => endPointer(event.pointerId)} onPointerCancel={event => endPointer(event.pointerId)} onLostPointerCapture={event => endPointer(event.pointerId)}>
      <defs><clipPath id="press-circle"><circle r="141" /></clipPath></defs>
      <g transform={`scale(${zoom})`}>
        <circle r="143" fill="hsl(var(--card))" stroke="hsl(var(--primary))" strokeWidth="3" />
        <g clipPath="url(#press-circle)">
          <circle r="115" fill="none" stroke="hsl(var(--border))" strokeDasharray="2 6" />
          <rect x={-view.gap - 8} y="-75" width="8" height="150" rx="4" fill="hsl(var(--destructive))" />
          <rect x={view.gap} y="-75" width="8" height="150" rx="4" fill="hsl(var(--destructive))" />
          {view.balls.map(ball => <circle key={ball.id} cx={ball.x} cy={ball.y} r="4" fill="hsl(var(--premium-gold))" stroke="hsl(var(--foreground) / 0.3)" strokeWidth="0.5" />)}
          {level >= 3 && mode !== 'zen' && <circle cx={Math.cos(view.elapsed * 0.7) * 100} cy={Math.sin(view.elapsed * 0.7) * 100} r="8" fill="hsl(var(--destructive))" stroke="hsl(var(--foreground))" />}
          {mode === 'split' && <path transform={`translate(${view.bumper.x} ${view.bumper.y})`} d="M0,-16 L16,0 L0,16 L-16,0 Z" fill="hsl(var(--primary))" stroke="hsl(var(--foreground))" strokeWidth="2" />}
        </g>
      </g>
    </svg>
    <div className="flex justify-center gap-2"><Button variant="outline" size="sm" aria-label="Zoom arena out" onClick={() => changeZoom(zoom - 0.2)}>−</Button><Button variant="outline" size="sm" onClick={() => changeZoom(1)}>Reset view</Button><Button variant="outline" size="sm" aria-label="Zoom arena in" onClick={() => changeZoom(zoom + 0.2)}>+</Button></div>
    {mode === 'zen' && <div className="mx-auto max-w-sm space-y-4">
      <div className="space-y-2"><p className="text-xs text-muted-foreground">Launch angle: {angle}° (next launch)</p><Slider aria-label="Launch angle" value={[angle]} min={10} max={80} step={1} disabled={status !== 'ready'} onValueChange={([v]) => { setAngle(v); game.current = createPressGame(level, mode, v); setView({ ...game.current }); }} /></div>
      <div className="space-y-2"><p className="text-xs text-muted-foreground">Simulation speed: {speed.toFixed(1)}×</p><Slider aria-label="Simulation speed" value={[speed]} min={0.5} max={1.5} step={0.1} onValueChange={([v]) => setSpeed(v)} /></div>
    </div>}
    {mode === 'split' && <MovementControls label="Majestic Press Pop bumper" disabled={status !== 'playing'} repeat repeatUp onDirection={steer} />}
    {status === 'won' ? <CompletedLevelControls level={level} onNext={n => load(n)} onReplay={() => load(level)} /> : <div className="flex flex-wrap justify-center gap-2">
      {mode === 'press' && <Button disabled={status !== 'playing'} aria-pressed={held} style={{ touchAction: 'none' }} onPointerDown={event => { if (status !== 'playing' || event.button !== 0) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); pressing.current = true; setHeld(true); }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onBlur={release} onKeyDown={event => { if ((event.key === ' ' || event.key === 'Enter') && status === 'playing') { event.preventDefault(); pressing.current = true; setHeld(true); } }} onKeyUp={release}>Hold Press</Button>}
      <Button onClick={() => { release(); if (status === 'lost') load(level); else setStatus(status === 'playing' ? 'paused' : 'playing'); }}>{status === 'playing' ? 'Pause' : status === 'paused' ? 'Resume' : status === 'lost' ? 'Try again' : 'Start'}</Button>
      <Button variant="outline" onClick={() => load(level)}>Replay level</Button>
    </div>}
    <p className="text-center text-xs text-muted-foreground">Golden balls multiply. Seven levels, no sound effects. Changing play style starts a fresh round.</p>
  </div>;
};
