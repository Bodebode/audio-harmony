import { createContext, useContext, useLayoutEffect, useState, useEffect, type ReactNode } from "react";
import { resolveTheme, THEME_STORAGE_KEY, type AppTheme } from "@/lib/theme";

const ThemeContext = createContext<{ theme: AppTheme; setTheme: (theme: AppTheme) => void } | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<AppTheme>(() => {
    try { return resolveTheme(localStorage.getItem(THEME_STORAGE_KEY)); }
    catch { return resolveTheme(null); }
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme !== "ivory");
    try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch { /* Session choice still works without storage. */ }
  }, [theme]);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) setTheme(resolveTheme(event.newValue));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useAppTheme requires ThemeProvider");
  return context;
}