// Theme choice: a saved choice wins, otherwise the system preference.

export type Theme = "light" | "dark";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export function initialTheme(saved: unknown, prefersDark: boolean): Theme {
  if (isTheme(saved)) return saved;
  return prefersDark ? "dark" : "light";
}
