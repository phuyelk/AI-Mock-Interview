"use client";

import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "light";
    }
    const saved = window.localStorage.getItem("if-theme") as Theme | null;
    return saved ?? "light";
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const updateTheme = (nextTheme: Theme) => {
    setTheme(nextTheme);
    window.localStorage.setItem("if-theme", nextTheme);
  };

  const toggleTheme = () => updateTheme(theme === "light" ? "dark" : "light");

  return { theme, setTheme: updateTheme, toggleTheme };
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
}
