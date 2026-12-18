"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";

type Theme = "dark" | "light";

interface SiteState {
  theme: Theme;
  /** Switch theme; `origin` = viewport point the reveal circle grows from */
  setTheme: (t: Theme, origin?: { x: number; y: number }) => void;
  recruiter: boolean;
  setRecruiter: (on: boolean) => void;
  reducedMotion: boolean;
  /** true when any heavy motion should be skipped (reduced motion OR recruiter mode) */
  motionOff: boolean;
  /** Flashlight veil currently covering the hero */
  torch: boolean;
  setTorch: (on: boolean) => void;
  terminalOpen: boolean;
  setTerminalOpen: (on: boolean) => void;
}

const Ctx = createContext<SiteState | null>(null);

export function useSite() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSite must be used inside <SiteProvider>");
  return c;
}

function readAttr<T extends string>(name: string, fallback: T): T {
  if (typeof document === "undefined") return fallback;
  return (document.documentElement.getAttribute(name) as T) || fallback;
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  // The blocking script in <head> has already written the real values to <html>;
  // state starts at the server defaults (no hydration mismatch) and syncs right after mount.
  const [theme, setThemeState] = useState<Theme>("dark");
  const [recruiter, setRecruiterState] = useState(false);
  const [reducedMotion, setReduced] = useState(false);
  const [torch, setTorch] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from attributes set before paint */
    setThemeState(readAttr<Theme>("data-theme", "dark"));
    setRecruiterState(readAttr<string>("data-recruiter", "off") === "on");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const apply = (t: Theme) => {
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("theme", t);
    } catch {}
  };

  const setTheme = useCallback(
    (t: Theme, origin?: { x: number; y: number }) => {
      const root = document.documentElement;
      const x = origin?.x ?? innerWidth;
      const y = origin?.y ?? 0;
      root.style.setProperty("--vt-x", `${x}px`);
      root.style.setProperty("--vt-y", `${y}px`);
      root.style.setProperty("--vt-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
      const run = () =>
        flushSync(() => {
          apply(t);
          setThemeState(t);
        });
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (doc.startViewTransition) doc.startViewTransition(run);
      else run();
    },
    []
  );

  const setRecruiter = useCallback((on: boolean) => {
    document.documentElement.dataset.recruiter = on ? "on" : "off";
    try {
      localStorage.setItem("recruiter", on ? "on" : "off");
    } catch {}
    setRecruiterState(on);
  }, []);

  const value = useMemo<SiteState>(
    () => ({
      theme,
      setTheme,
      recruiter,
      setRecruiter,
      reducedMotion,
      motionOff: reducedMotion || recruiter,
      torch,
      setTorch,
      terminalOpen,
      setTerminalOpen,
    }),
    [theme, setTheme, recruiter, setRecruiter, reducedMotion, torch, terminalOpen]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Inline, render-blocking: theme + recruiter + intro mode set before first paint (no flash). */
export const bootScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.setAttribute('data-theme',t);var r=localStorage.getItem('recruiter')==='on';d.setAttribute('data-recruiter',r?'on':'off');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;var seen=sessionStorage.getItem('intro-seen');d.setAttribute('data-intro',(r||rm)?'fade':(seen?'return':'loader'))}catch(e){}})();`;
