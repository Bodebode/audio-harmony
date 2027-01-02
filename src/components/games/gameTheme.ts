export interface GameColors {
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  primary: string;
  gold: string;
  danger: string;
}

/** Reads the listener's current theme so canvas games match the rest of the app. */
export function readGameColors(): GameColors {
  const styles = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string, alpha?: number) => {
    const value = styles.getPropertyValue(name).trim();
    if (!value) return fallback;
    return alpha === undefined ? `hsl(${value})` : `hsl(${value} / ${alpha})`;
  };
  return {
    background: token("--card", "#101b20"),
    surface: token("--foreground", "rgba(255,255,255,0.12)", 0.12),
    foreground: token("--foreground", "#f5f5f5"),
    muted: token("--muted-foreground", "#8a9aa0"),
    primary: token("--primary", "#45c7e8"),
    gold: token("--premium-gold", "#ffd21a"),
    danger: token("--destructive", "#e5484d"),
  };
}
