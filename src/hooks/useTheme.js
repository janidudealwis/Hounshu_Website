import { useCallback, useState } from "react";

// The initial theme is applied by the inline script in index.html (before first
// paint) so there is no flash; this hook reads it back and handles toggling.
const STORAGE_KEY = "theme";
const THEME_COLORS = { dark: "#070d07", light: "#f8faf9" };

function readTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);

  const toggleTheme = useCallback(() => {
    const next = readTheme() === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[next]);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable (private mode) — theme still applies for this visit */
    }
    setTheme(next);
  }, []);

  return { theme, toggleTheme };
}
