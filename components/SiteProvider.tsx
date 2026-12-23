"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

const Ctx = createContext({ motionOff: false });
export const useSite = () => useContext(Ctx);

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** Shares one thing: whether the visitor has asked for less motion. */
export function SiteProvider({ children }: { children: React.ReactNode }) {
  const motionOff = useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => false);
  return <Ctx.Provider value={{ motionOff }}>{children}</Ctx.Provider>;
}
