export const THEMES = ["night", "heritage", "ivory"] as const;
export type AppTheme = typeof THEMES[number];
export const DEFAULT_THEME: AppTheme = "night";
export const THEME_STORAGE_KEY = "alkeplay-theme";

export function resolveTheme(value: unknown): AppTheme {
  return THEMES.find(theme => theme === value) ?? DEFAULT_THEME;
}