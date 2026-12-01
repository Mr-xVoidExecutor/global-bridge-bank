"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext<{ dark: boolean; toggle: () => void }>({ dark: false, toggle: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
    const prefers = typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved ? saved === "dark" : prefers;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);
  const toggle = () => {
    setDark((d) => {
      const nd = !d;
      document.documentElement.classList.toggle("dark", nd);
      try { localStorage.setItem("theme", nd ? "dark" : "light"); } catch {}
      return nd;
    });
  };
  return <Ctx.Provider value={{ dark, toggle }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
